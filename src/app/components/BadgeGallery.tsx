import { Card } from "@/app/components/ui/card";
import { Badge as BadgeUI } from "@/app/components/ui/badge";
import { Award, ShieldCheck, Activity, Star, Trophy } from "lucide-react";

interface Badge {
    name: string;
    description: string;
    icon: string;
    awarded_at: string;
}

interface BadgeGalleryProps {
    badges: Badge[];
}

const iconMap: Record<string, any> = {
    ShieldCheck: ShieldCheck,
    Activity: Activity,
    Star: Star,
    Trophy: Trophy,
    Award: Award
};

export function BadgeGallery({ badges }: BadgeGalleryProps) {
    return (
        <Card className="p-6 mb-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg">
                    <Trophy className="size-6 text-white" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Your Achievements</h2>
                    <p className="text-sm text-gray-600">Badges earned through smart financial habits</p>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {badges.length === 0 ? (
                    <div className="col-span-full py-8 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed">
                        <Award className="size-10 mx-auto mb-2 opacity-20" />
                        <p>Keep tracking to earn your first badge!</p>
                    </div>
                ) : (
                    badges.map((badge, idx) => {
                        const Icon = iconMap[badge.icon] || Award;
                        return (
                            <div
                                key={idx}
                                className="flex flex-col items-center p-4 rounded-xl border border-yellow-100 bg-gradient-to-b from-yellow-50 to-white hover:shadow-md transition-all group"
                            >
                                <div className="p-3 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                    <Icon className="size-8 text-yellow-600" />
                                </div>
                                <h3 className="font-bold text-gray-900 text-sm text-center line-clamp-1">{badge.name}</h3>
                                <p className="text-[10px] text-gray-500 text-center mt-1 leading-tight">{badge.description}</p>
                                <BadgeUI variant="outline" className="mt-2 text-[10px] border-yellow-200 text-yellow-700 bg-yellow-50">
                                    Earned
                                </BadgeUI>
                            </div>
                        );
                    })
                )}
            </div>
        </Card>
    );
}
