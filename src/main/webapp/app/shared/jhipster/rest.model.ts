// The dates and times of the REST API, as the server sends them in ISO 8601.

/** A `LocalDate`, like `2026-11-18`. */
export type RestLocalDate = string;
/** An `Instant`, in UTC, like `2026-11-18T10:00:00Z`. */
export type RestInstant = string;
/** A `ZonedDateTime`, with its offset, like `2026-11-18T10:00:00-03:00`. */
export type RestZonedDateTime = string;
/** A `Duration`, like `PT1H30M`. */
export type RestDuration = string;
/** A `LocalTime`, like `10:00:00`. */
export type RestLocalTime = string;
