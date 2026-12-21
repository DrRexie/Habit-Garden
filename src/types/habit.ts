export type GrowthStage = 'seed' | 'sprout' | 'bud' | 'flower';

export type PlantSpecies = 'lotus' | 'rose' | 'star' | 'iris' | 'poppy' | 'palm';

export interface Habit {
  id: string;
  name: string;
  species: PlantSpecies;
  completedDates: string[];
  createdAt: string;
}

export interface GardenState {
  version: number;
  ownerName: string;
  habits: Habit[];
  lastCelebratedDate: string | null;
}

export const SPECIES_OPTIONS: ReadonlyArray<{ id: PlantSpecies; label: string }> = [
  { id: 'lotus', label: 'Desert Lotus' },
  { id: 'rose', label: 'Sand Rose' },
  { id: 'star', label: 'Golden Star' },
  { id: 'iris', label: 'Oasis Iris' },
  { id: 'poppy', label: 'Saffron Poppy' },
  { id: 'palm', label: 'Date Bloom' },
];

export const STAGE_LABELS: Record<GrowthStage, string> = {
  seed: 'Seed',
  sprout: 'Sprout',
  bud: 'Bud',
  flower: 'Flower',
};

export const STAGE_ORDER: ReadonlyArray<GrowthStage> = ['seed', 'sprout', 'bud', 'flower'];
