import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

interface StatItem {
  label: string;
  value: number;
  icon: LucideIcon;
  variant?: "default" | "accent" | "muted";
}


const StatCard = ({
  label,
  value,
  icon: Icon,
  variant = "default",
}: StatItem) => {
  const isAccent = variant === "accent";
  const isMuted = variant === "muted";

  return (
    <Card
      className={
        isAccent
          ? "border-primary bg-primary text-primary-foreground"
          : isMuted
            ? "border-border bg-muted/50"
            : "border-border bg-card"
      }
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle
          className={`text-sm font-medium ${
            isAccent
              ? "text-primary-foreground/80"
              : isMuted
                ? "text-muted-foreground"
                : "text-muted-foreground"
          }`}
        >
          {label}
        </CardTitle>
        <div
          className={`rounded-md p-2 ${
            isAccent
              ? "bg-primary-foreground/10"
              : isMuted
                ? "bg-muted"
                : "bg-secondary"
          }`}
        >
          <Icon
            className={`h-4 w-4 ${
              isAccent
                ? "text-primary-foreground"
                : isMuted
                  ? "text-muted-foreground"
                  : "text-secondary-foreground"
            }`}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div
          className={`text-3xl font-bold ${
            isAccent ? "text-primary-foreground" : "text-foreground"
          }`}
        >
          {value}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard