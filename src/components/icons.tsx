import {
  ArrowLeft,
  ArrowRight,
  Bean,
  Bug,
  Bus,
  Check,
  Circle,
  Droplets,
  Eye,
  Flame,
  Handshake,
  Leaf,
  Monitor,
  QrCode,
  School,
  ShoppingBasket,
  Sprout,
  TreeDeciduous,
  Trees,
  Users,
  Waves,
  type LucideIcon,
} from 'lucide-react';

export const sceneIcons: Record<string, LucideIcon> = {
  sprout: Sprout,
  seed: Bean,
  water: Droplets,
  qr: QrCode,
  circle: Users,
  leaf: Leaf,
  basket: ShoppingBasket,
  school: School,
  trees: Trees,
  bamboo: TreeDeciduous,
  bus: Bus,
  flame: Flame,
  screen: Monitor,
  butterfly: Bug,
  eye: Eye,
  exchange: Handshake,
};

export function SceneIcon({ name, size = 20, strokeWidth = 1.8 }: { name: string; size?: number; strokeWidth?: number }) {
  const Cmp = sceneIcons[name] ?? Sprout;
  return <Cmp size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export { ArrowLeft, ArrowRight, Check };
