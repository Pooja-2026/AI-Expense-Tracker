import os
import json
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, send_file
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import io
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet

app = Flask(__name__)
CORS(app)

# Database Configuration
# BEFORE RUNNING: 
# 1. Create a database named 'expense_tracker' in your PostgreSQL.
# 2. CHANGE THE PASSWORD BELOW to your Windows PostgreSQL password.
DB_USERNAME = os.environ.get('DB_USERNAME', 'postgres')
DB_PASSWORD = os.environ.get('DB_PASSWORD', 'password') 
DB_HOST = os.environ.get('DB_HOST', 'localhost')
DB_PORT = os.environ.get('DB_PORT', '5432')
DB_NAME = os.environ.get('DB_NAME', 'expense_db')

app.config['SQLALCHEMY_DATABASE_URI'] = f'postgresql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Wrap DB operations in try-except for better error messages
def init_db():
    try:
        with app.app_context():
            # 1. Create tables if they don't exist
            db.create_all()
            
            # 2. AUTO-FIX: Add monthly_budget if it's missing from existing 'user' table
            from sqlalchemy import text
            with db.engine.connect() as conn:
                # Check if column exists (PostgreSQL)
                check_sql = text("""
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name='users' AND column_name='monthly_budget'
                """)
                result = conn.execute(check_sql).fetchone()
                
                if not result:
                    # Check if 'user' table exists to migrate or just add to 'users'
                    check_users_exist = text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')")
                    if conn.execute(check_users_exist).scalar():
                        print("--- AUTO-FIX: Adding missing column 'monthly_budget' to 'users' ---")
                        conn.execute(text('ALTER TABLE "users" ADD COLUMN monthly_budget DOUBLE PRECISION DEFAULT 2000.0'))
                        conn.commit()
                
                # Check for currency column
                check_currency_sql = text("""
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name='users' AND column_name='currency'
                """)
                if not conn.execute(check_currency_sql).fetchone():
                    check_users_exist = text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')")
                    if conn.execute(check_users_exist).scalar():
                        print("--- AUTO-FIX: Adding missing column 'currency' to 'users' ---")
                        conn.execute(text("ALTER TABLE \"users\" ADD COLUMN currency VARCHAR(10) DEFAULT 'INR'"))
                        conn.commit()
                
                print("Database connection verified and schema is correct.")
            
    except Exception as e:
        print(f"--- DATABASE ERROR ---")
        print(f"Error: {e}")
        print("Please ensure PostgreSQL is running and your password is 'password'.")
        print(f"-----------------------")

# Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    monthly_budget = db.Column(db.Float, default=2000.0)
    currency = db.Column(db.String(10), default='INR') # Options: INR, USD, EUR
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Expense(db.Model):
    __tablename__ = 'expenses'
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.String(200), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    date = db.Column(db.Date, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    user = db.relationship('User', backref=db.backref('expenses', lazy=True))

class Goal(db.Model):
    __tablename__ = 'goals'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    target_amount = db.Column(db.Float, nullable=False)
    current_amount = db.Column(db.Float, default=0.0)
    deadline = db.Column(db.Date)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

class Badge(db.Model):
    __tablename__ = 'badges'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    description = db.Column(db.String(200))
    icon = db.Column(db.String(50))
    awarded_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    user = db.relationship('User', backref=db.backref('badges', lazy=True))

# Helper functions for Uniqueness
def get_wellness_score(user_id, month=None, year=None):
    """Calculate financial health score based on spending vs budget"""
    expenses = Expense.query.filter_by(user_id=user_id).all()
    # Simple logic: higher score if average spending is low and consistent
    if not expenses:
        return 100
    
    total = sum(e.amount for e in expenses)
    user = User.query.get(user_id)
    budget = user.monthly_budget if user else 2000.0
    ratio = total / budget
    
    score = max(0, min(100, int((1 - ratio) * 100)))
    return score

def predict_goal_date(goal):
    """Predict when a goal will be reached based on average monthly savings"""
    # Mock prediction logic
    # In a full app, this would analyze monthly income vs spending
    savings_velocity = 300 # Assume $300/month savings
    needed = goal.target_amount - goal.current_amount
    if needed <= 0:
        return datetime.now().date()
    
    months_needed = needed / savings_velocity
    days_needed = int(months_needed * 30.44)
    return datetime.now().date() + timedelta(days=days_needed)

# API Endpoints
@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"error": "Email already exists"}), 400
    
    hashed_pw = generate_password_hash(data['password'])
    new_user = User(name=data['name'], email=data['email'], password=hashed_pw)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({
        "message": "User created", 
        "user": {
            "id": new_user.id,
            "email": new_user.email, 
            "name": new_user.name,
            "monthly_budget": new_user.monthly_budget,
            "currency": new_user.currency
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if user and check_password_hash(user.password, data['password']):
        return jsonify({
            "user": {
                "id": user.id, 
                "email": user.email, 
                "name": user.name,
                "monthly_budget": user.monthly_budget,
                "currency": user.currency
            }
        }), 200
    return jsonify({"error": "Invalid credentials"}), 401

@app.route('/api/user/settings', methods=['POST'])
def update_user_settings():
    user_id = request.args.get('user_id')
    if not user_id: return jsonify({"error": "Unauthorized"}), 401
    
    data = request.json
    user = User.query.get(user_id)
    if user:
        if 'monthly_budget' in data: user.monthly_budget = data['monthly_budget']
        if 'currency' in data: user.currency = data['currency']
        db.session.commit()
        return jsonify({
            "message": "Settings updated", 
            "monthly_budget": user.monthly_budget,
            "currency": user.currency
        }), 200
    return jsonify({"error": "User not found"}), 404

@app.route('/api/user/budget', methods=['POST'])
def update_budget():
    user_id = request.args.get('user_id')
    if not user_id: return jsonify({"error": "Unauthorized"}), 401
    
    data = request.json
    user = User.query.get(user_id)
    if user:
        user.monthly_budget = data.get('monthly_budget', 2000.0)
        db.session.commit()
        return jsonify({"message": "Budget updated", "monthly_budget": user.monthly_budget}), 200
    return jsonify({"error": "User not found"}), 404

@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if user:
        # In a real app, send actual email. Here we just confirm the user exists.
        return jsonify({"message": "Reset instructions sent to your email"}), 200
    return jsonify({"error": "No account found with this email"}), 404

@app.route('/api/expenses', methods=['GET', 'POST'])
def handle_expenses():
    user_id = request.args.get('user_id') # In production use JWT
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    if request.method == 'POST':
        data = request.json
        # Auto-categorization logic (Mock)
        category = data.get('category', 'General')
        if 'grocery' in data['description'].lower(): category = 'Food'
        if 'netflix' in data['description'].lower(): category = 'Entertainment'
        
        new_expense = Expense(
            description=data['description'],
            amount=data['amount'],
            category=category,
            date=datetime.strptime(data['date'], '%Y-%m-%d'),
            user_id=user_id
        )
        db.session.add(new_expense)
        db.session.commit()
        
        # Trigger badge check (simplified)
        award_badges(user_id)
        
        return jsonify({"message": "Expense added", "id": new_expense.id}), 201

    query = Expense.query.filter_by(user_id=user_id)
    
    month = request.args.get('month')
    year = request.args.get('year')
    if month and year:
        from sqlalchemy import extract
        query = query.filter(extract('month', Expense.date) == int(month), extract('year', Expense.date) == int(year))

    expenses = query.order_by(Expense.date.desc()).all()
    return jsonify([{
        "id": e.id,
        "description": e.description,
        "amount": e.amount,
        "category": e.category,
        "date": e.date.strftime('%Y-%m-%d')
    } for e in expenses])

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
def delete_expense(expense_id):
    user_id = request.args.get('user_id')
    expense = Expense.query.get(expense_id)
    if expense and str(expense.user_id) == str(user_id):
        db.session.delete(expense)
        db.session.commit()
        return jsonify({"message": "Expense deleted"}), 200
    return jsonify({"error": "Expense not found or unauthorized"}), 404

@app.route('/api/wellness-score', methods=['GET'])
def wellness_score():
    user_id = request.args.get('user_id')
    month = request.args.get('month')
    year = request.args.get('year')
    if not user_id: return jsonify({"error": "Unauthorized"}), 401
    return jsonify({"score": get_wellness_score(user_id, month, year)})

@app.route('/api/goals', methods=['GET', 'POST'])
def handle_goals():
    user_id = request.args.get('user_id')
    if not user_id: return jsonify({"error": "Unauthorized"}), 401

    if request.method == 'POST':
        data = request.json
        new_goal = Goal(
            title=data['title'],
            target_amount=data['target_amount'],
            current_amount=data.get('current_amount', 0),
            user_id=user_id
        )
        db.session.add(new_goal)
        db.session.commit()
        return jsonify({"message": "Goal created"}), 201

    goals = Goal.query.filter_by(user_id=user_id).all()
    return jsonify([{
        "id": g.id,
        "title": g.title,
        "target_amount": g.target_amount,
        "current_amount": g.current_amount,
        "predicted_completion": predict_goal_date(g).strftime('%Y-%m-%d')
    } for g in goals])

def award_badges(user_id):
    try:
        user = User.query.get(user_id)
        if not user: return
        
        expenses = Expense.query.filter_by(user_id=user_id).all()
        total = sum(e.amount for e in expenses)
        
        # 1. Budget Hero Badge
        if total < user.monthly_budget * 0.8 and len(expenses) >= 5:
            if not Badge.query.filter_by(user_id=user_id, name="Budget Hero").first():
                db.session.add(Badge(name="Budget Hero", description="Kept spending under 80% of budget!", icon="ShieldCheck", user_id=user_id))
        
        # 2. Consistent Tracker Badge
        if len(expenses) >= 10:
            if not Badge.query.filter_by(user_id=user_id, name="Consistent Tracker").first():
                db.session.add(Badge(name="Consistent Tracker", description="Tracked more than 10 expenses!", icon="Activity", user_id=user_id))
        
        db.session.commit()
    except Exception as e:
        print(f"Error awarding badges: {e}")

@app.route('/api/user/badges', methods=['GET'])
def get_badges():
    user_id = request.args.get('user_id')
    if not user_id: return jsonify([]), 200
    badges = Badge.query.filter_by(user_id=user_id).all()
    return jsonify([{
        "name": b.name,
        "description": b.description,
        "icon": b.icon,
        "awarded_at": b.awarded_at.isoformat()
    } for b in badges])

@app.route('/api/export/pdf', methods=['GET'])
def export_pdf():
    try:
        user_id = request.args.get('user_id')
        month = request.args.get('month')
        year = request.args.get('year')
        user = User.query.get(user_id)
        if not user: return "User not found", 404
        
        query = Expense.query.filter_by(user_id=user_id)
        if month and year:
            from sqlalchemy import extract
            query = query.filter(extract('month', Expense.date) == int(month), extract('year', Expense.date) == int(year))
        
        expenses = query.order_by(Expense.date.desc()).all()
        
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
        elements = []
        styles = getSampleStyleSheet()
        
        # Define Custom Styles
        title_style = styles['Title']
        title_style.textColor = colors.HexColor("#4F46E5") # Indigo
        title_style.fontSize = 28
        title_style.alignment = 1 # Center
        
        subtitle_style = styles['Normal']
        subtitle_style.textColor = colors.grey
        subtitle_style.fontSize = 12
        subtitle_style.alignment = 1
        
        heading_style = styles['Heading2']
        heading_style.textColor = colors.HexColor("#1E293B")
        heading_style.fontSize = 16
        
        # 1. Header Section
        elements.append(Paragraph("AI Expense Tracker", title_style))
        elements.append(Paragraph(f"Monthly Financial Report for {user.name}", subtitle_style))
        month_name = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][int(month)-1] if month else "All Time"
        elements.append(Paragraph(f"Period: {month_name} {year if year else ''}", subtitle_style))
        elements.append(Spacer(1, 40))
        
        # Currency Symbol Logic
        # Note: Using 'Rs.' for INR as standard fonts like Helvetica don't support '₹'
        curr_map = {'INR': 'Rs.', 'USD': '$', 'EUR': '€'}
        sym = curr_map.get(user.currency, 'Rs.')
        
        # 2. Summary Boxes (Using a small table to align them)
        total_spent = sum(e.amount for e in expenses)
        budget = user.monthly_budget
        remaining = budget - total_spent
        
        summary_data = [
            ["TOTAL SPENT", "MONTHLY BUDGET", "REMAINING", "EXPENSES"],
            [f"{sym} {total_spent:,.2f}", f"{sym} {budget:,.2f}", f"{sym} {remaining:,.2f}", f"{len(expenses)}"]
        ]
        
        summary_table = Table(summary_data, colWidths=[130, 130, 130, 120])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#F8FAFC")),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor("#64748B")),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('TEXTCOLOR', (0, 1), (0, 1), colors.HexColor("#E11D48")), # Spent color
            ('TEXTCOLOR', (1, 1), (1, 1), colors.HexColor("#4F46E5")), # Budget color
            ('TEXTCOLOR', (2, 1), (2, 1), colors.HexColor("#059669") if remaining >= 0 else colors.red), # Remaining color
            ('FONTSIZE', (0, 1), (-1, 1), 18),
            ('FONTNAME', (0, 1), (-1, 1), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 1), (-1, 1), 20),
            ('TOPPADDING', (0, 1), (-1, 1), 10),
        ]))
        elements.append(summary_table)
        elements.append(Spacer(1, 40))
        
        # 3. Expense List Table
        elements.append(Paragraph("Detailed Transactions", heading_style))
        elements.append(Spacer(1, 10))
        
        data = [["DATE", "DESCRIPTION", "CATEGORY", "AMOUNT"]]
        for exp in expenses:
            data.append([
                exp.date.strftime('%d %b %Y'), 
                exp.description, 
                exp.category, 
                f"{sym} {exp.amount:,.2f}"
            ])
            
        t = Table(data, colWidths=[100, 220, 100, 90])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('ALIGN', (3, 0), (3, -1), 'RIGHT'), # Align amount to right
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('TOPPADDING', (0, 0), (-1, 0), 12),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F5F9")]),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 1), (-1, -1), 8),
            ('TOPPADDING', (0, 1), (-1, -1), 8),
        ]))
        elements.append(t)
        
        # 4. Footer
        elements.append(Spacer(1, 40))
        footer_style = styles['Normal']
        footer_style.fontSize = 8
        footer_style.textColor = colors.grey
        elements.append(Paragraph("This is a computer-generated report from AI Expense Tracker. Stay financially healthy! ✨", footer_style))
        
        doc.build(elements)
        buffer.seek(0)
        return send_file(buffer, as_attachment=True, download_name=f"Expense_Report_{month_name}_{year}.pdf", mimetype='application/pdf')
    except Exception as e:
        print(f"PDF Export error: {e}")
        return str(e), 500

@app.route('/api/year-summary', methods=['GET'])
def year_summary():
    user_id = request.args.get('user_id')
    year = int(request.args.get('year', datetime.now().year))
    if not user_id: return jsonify([]), 200
    
    user = User.query.get(user_id)
    from sqlalchemy import extract, func
    
    # Query for monthly totals
    summary = db.session.query(
        extract('month', Expense.date).label('month'),
        func.sum(Expense.amount).label('total')
    ).filter(
        Expense.user_id == user_id,
        extract('year', Expense.date) == year
    ).group_by('month').all()
    
    # Map months
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    results = []
    
    # Create a full 12-month map
    spending_map = {int(s.month): s.total for s in summary}
    
    for m in range(1, 13):
        total = spending_map.get(m, 0.0)
        status = "Healthy"
        if total > user.monthly_budget: status = "Over Budget"
        elif total > user.monthly_budget * 0.8: status = "Warning"
        
        results.append({
            "id": m,
            "month": month_names[m-1],
            "total": total,
            "budget": user.monthly_budget,
            "status": status
        })
        
    return jsonify(results)

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
