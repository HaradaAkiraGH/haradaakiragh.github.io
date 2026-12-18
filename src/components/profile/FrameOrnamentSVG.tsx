import type { ComponentType } from 'react';
import { SolarisAstrolabe, CamellyaBloom, ShorekeeperButterfly } from './CelestialOrnaments';
import { JinhsiDragon, ChangliPhoenix, HavocAbyss } from './ElementalOrnaments';
import { GlacioFrost, AeroTempest, RoyalGold } from './ClassicOrnaments';

const ornaments: Record<string, ComponentType> = {
  'solaris-astrolabe': SolarisAstrolabe,
  'camellya-bloom': CamellyaBloom,
  'shorekeeper-butterfly': ShorekeeperButterfly,
  'jinhsi-dragon': JinhsiDragon,
  'changli-phoenix': ChangliPhoenix,
  'havoc-abyss': HavocAbyss,
  'glacio-frost': GlacioFrost,
  'aero-tempest': AeroTempest,
  'royal-gold': RoyalGold,
};

export function FrameOrnamentSVG({ frameId }: { frameId: string }) {
  const Ornament = ornaments[frameId];
  return Ornament ? <span aria-hidden="true"><Ornament /></span> : null;
}
