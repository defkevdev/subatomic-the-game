import { TriviaPrompt } from '../types/game';
import { SCIENCE_HARD_PART_1 } from './promptsScienceHardPart1';
import { SCIENCE_HARD_PART_2 } from './promptsScienceHardPart2';

/**
 * 30 Advanced Hard Science & Space Prompts for SUBATOMIC.
 * Spanning precisely from Kilometer scale down to Nanometer scale (5 prompts per scale tier):
 * - km: sci_hard_01 to sci_hard_05 (Asteroids/comets, pulsars/magnetars, impact craters, planetary volcanoes, oceanic trenches)
 * - m:  sci_hard_06 to sci_hard_10 (Particle detectors, telescope dishes, prehistoric mega-animals, space station modules, hydrothermal vent fields)
 * - cm: sci_hard_11 to sci_hard_15 (Famous meteorites, laser crystals, endocrine glands, radioactive minerals, brain sub-structures)
 * - mm: sci_hard_16 to sci_hard_20 (Micro-invertebrates, semiconductor die elements, ear ossicles, meteorite chondrules, physics detector sensors)
 * - µm: sci_hard_21 to sci_hard_25 (Giant viruses, cell organelle sub-compartments, extremophile microbes, specialized CNS neurons, atmospheric aerosols)
 * - nm: sci_hard_26 to sci_hard_30 (Macromolecular machines, sub-90nm viruses, carbon nanomaterials, nucleic acid dimensions, crystallographic lattices)
 */
export const SCIENCE_HARD_PROMPTS: TriviaPrompt[] = [
  ...SCIENCE_HARD_PART_1,
  ...SCIENCE_HARD_PART_2,
];
