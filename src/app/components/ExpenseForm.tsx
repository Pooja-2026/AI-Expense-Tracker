import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { AlertCircle } from "lucide-react";

interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currencySymbol?: string;
  onAddExpense: (expense: {
    description: string;
    amount: number;
    category: string;
    date: string;
  }) => void;
}

const categories = [
  "Food",
  "Transport",
  "Entertainment",
  "Utilities",
  "Shopping",
  "Healthcare",
  "Education",
  "Other"
];

export function ExpenseForm({ open, onOpenChange, onAddExpense, currencySymbol = '₹' }: ExpenseFormProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<{
    description?: string;
    amount?: string;
    category?: string;
    date?: string;
  }>({});
  const [touched, setTouched] = useState<{
    description?: boolean;
    amount?: boolean;
    category?: boolean;
    date?: boolean;
  }>({});

  const validateDescription = (value: string): string | undefined => {
    if (!value || value.trim() === "") {
      return "Description is required";
    }
    if (value.trim().length < 3) {
      return "Description must be at least 3 characters";
    }
    if (value.trim().length > 100) {
      return "Description must be less than 100 characters";
    }
    return undefined;
  };

  const validateAmount = (value: string): string | undefined => {
    if (!value || value.trim() === "") {
      return "Amount is required";
    }
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return "Please enter a valid number";
    }
    if (numValue <= 0) {
      return "Amount must be greater than 0";
    }
    if (numValue > 999999) {
      return "Amount must be less than 1,000,000";
    }
    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
      return "Amount can have at most 2 decimal places";
    }
    return undefined;
  };

  const validateCategory = (value: string): string | undefined => {
    if (!value || value.trim() === "") {
      return "Please select a category";
    }
    return undefined;
  };

  const validateDate = (value: string): string | undefined => {
    if (!value) {
      return "Date is required";
    }
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (selectedDate > today) {
      return "Date cannot be in the future";
    }

    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (selectedDate < oneYearAgo) {
      return "Date cannot be more than 1 year ago";
    }

    return undefined;
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (touched.description) {
      setErrors({ ...errors, description: validateDescription(value) });
    }
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    if (touched.amount) {
      setErrors({ ...errors, amount: validateAmount(value) });
    }
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    if (touched.category) {
      setErrors({ ...errors, category: validateCategory(value) });
    }
  };

  const handleDateChange = (value: string) => {
    setDate(value);
    if (touched.date) {
      setErrors({ ...errors, date: validateDate(value) });
    }
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched({ ...touched, [field]: true });

    switch (field) {
      case 'description':
        setErrors({ ...errors, description: validateDescription(description) });
        break;
      case 'amount':
        setErrors({ ...errors, amount: validateAmount(amount) });
        break;
      case 'category':
        setErrors({ ...errors, category: validateCategory(category) });
        break;
      case 'date':
        setErrors({ ...errors, date: validateDate(date) });
        break;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const descriptionError = validateDescription(description);
    const amountError = validateAmount(amount);
    const categoryError = validateCategory(category);
    const dateError = validateDate(date);

    setTouched({
      description: true,
      amount: true,
      category: true,
      date: true
    });

    setErrors({
      description: descriptionError,
      amount: amountError,
      category: categoryError,
      date: dateError
    });

    // If no errors, proceed with adding expense
    if (!descriptionError && !amountError && !categoryError && !dateError) {
      onAddExpense({
        description: description.trim(),
        amount: parseFloat(amount),
        category,
        date
      });
      // Reset form
      setDescription("");
      setAmount("");
      setCategory("");
      setDate(new Date().toISOString().split('T')[0]);
      setErrors({});
      setTouched({});
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Add New Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g., Grocery Shopping"
              value={description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              onBlur={() => handleBlur('description')}
              className={errors.description && touched.description ? 'border-red-500 focus-visible:ring-red-500' : ''}
            />
            {errors.description && touched.description && (
              <div className="flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle className="size-4" />
                <span>{errors.description}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount ({currencySymbol})</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              onBlur={() => handleBlur('amount')}
              className={errors.amount && touched.amount ? 'border-red-500 focus-visible:ring-red-500' : ''}
            />
            {errors.amount && touched.amount && (
              <div className="flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle className="size-4" />
                <span>{errors.amount}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={category}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger
                id="category"
                onBlur={() => handleBlur('category')}
                className={errors.category && touched.category ? 'border-red-500 focus-visible:ring-red-500' : ''}
              >
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && touched.category && (
              <div className="flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle className="size-4" />
                <span>{errors.category}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              onBlur={() => handleBlur('date')}
              max={new Date().toISOString().split('T')[0]}
              className={errors.date && touched.date ? 'border-red-500 focus-visible:ring-red-500' : ''}
            />
            {errors.date && touched.date && (
              <div className="flex items-center gap-1 text-red-600 text-sm">
                <AlertCircle className="size-4" />
                <span>{errors.date}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              Add Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}