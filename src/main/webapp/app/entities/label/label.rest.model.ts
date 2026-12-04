/**
 * The Label entity, as the REST API sends it.
 */
export interface RestLabel {
  id: number;
  label: string;
}

/**
 * A new Label, sent to the REST API without the values the server generates.
 */
export type NewRestLabel = Omit<RestLabel, 'id'> & { id: null };

/**
 * The fields of a Label a partial update sends, with its primary key.
 */
export type PartialUpdateRestLabel = Partial<RestLabel> & Pick<RestLabel, 'id'>;
