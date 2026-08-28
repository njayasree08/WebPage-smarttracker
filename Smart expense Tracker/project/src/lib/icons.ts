import {
  Tag, UtensilsCrossed, ShoppingCart, Car, Home, Clapperboard,
  HeartPulse, ShoppingBag, GraduationCap, Plane, Briefcase,
  Laptop, TrendingUp, Gift, Plus, MoreHorizontal, Coffee,
  Bus, Bike, Dumbbell, Book, Smartphone, Zap, PiggyBank,
  CreditCard, Wallet, Receipt, Droplet, Wifi, Fuel,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Tag, UtensilsCrossed, ShoppingCart, Car, Home, Clapperboard,
  HeartPulse, ShoppingBag, GraduationCap, Plane, Briefcase,
  Laptop, TrendingUp, Gift, Plus, MoreHorizontal, Coffee,
  Bus, Bike, Dumbbell, Book, Smartphone, Zap, PiggyBank,
  CreditCard, Wallet, Receipt, Droplet, Wifi, Fuel,
};

export function getIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Tag;
}
