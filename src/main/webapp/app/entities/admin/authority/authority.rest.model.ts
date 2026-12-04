/**
 * The Authority entity, as the REST API sends it.
 */
export interface RestAuthority {
  name: string;
}

/**
 * A new Authority, sent to the REST API with its primary key, which the server does not generate.
 */
export type NewRestAuthority = RestAuthority;
