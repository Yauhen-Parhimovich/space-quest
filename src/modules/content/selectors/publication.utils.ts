import { PublicationStatus } from '../model';
import type { LabExperiment } from '../model';

/**
 * Эксперименты, которые можно показывать посетителю: запланированные (`planned`) публично не
 * показываются ни в одном приложении. Единственное место этого фильтра — экраны его не повторяют.
 */
export function getPublishedLabs(labs: readonly LabExperiment[]): LabExperiment[] {
  return labs.filter(({ publication }) => publication.status !== PublicationStatus.PLANNED);
}
