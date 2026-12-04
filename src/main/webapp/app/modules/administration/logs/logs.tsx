import { useEffect, useState } from 'react';
import { Translate, translate } from 'react-jhipster';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { type Level } from 'app/shared/jhipster/logs.model';
import PageTitle from 'app/shared/layout/page-title';
import { changeLogLevel, getLoggers } from '../administration.reducer';

const LEVELS: { level: Level; variant: string }[] = [
  { level: 'TRACE', variant: 'primary' },
  { level: 'DEBUG', variant: 'success' },
  { level: 'INFO', variant: 'info' },
  { level: 'WARN', variant: 'warning' },
  { level: 'ERROR', variant: 'danger' },
  { level: 'OFF', variant: 'secondary' },
];

export const LogsPage = () => {
  const [filter, setFilter] = useState('');
  const logs = useAppSelector(state => state.administration.logs);
  const isFetching = useAppSelector(state => state.administration.loading);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(getLoggers());
  }, []);

  const changeLevel = (loggerName, level) => () => dispatch(changeLogLevel(loggerName, level));

  const changeFilter = evt => setFilter(evt.target.value);

  const getClassName = (level, check, className) => `btn btn-sm btn-${level === check ? className : 'light'}`;

  const filterFn = l => l.name.toUpperCase().includes(filter.toUpperCase());

  const loggers = logs?.loggers ?? [];

  return (
    <div>
      <PageTitle title={translate('logs.title')} />
      <h2 id="logs-page-heading" data-cy="logsPageHeading">
        <Translate contentKey="logs.title">Logs</Translate>
      </h2>
      <p>
        <Translate contentKey="logs.nbloggers" interpolate={{ total: loggers.length }}>
          There are {loggers.length.toString()} loggers.
        </Translate>
      </p>

      <span>
        <Translate contentKey="logs.filter">Filter</Translate>
      </span>
      <input type="text" value={filter} onChange={changeFilter} className="form-control" disabled={isFetching} />

      <table className="table table-sm table-striped table-bordered" aria-describedby="logs-page-heading">
        <thead>
          <tr title="click to order">
            <th>
              <span>
                <Translate contentKey="logs.table.name">Name</Translate>
              </span>
            </th>
            <th>
              <span>
                <Translate contentKey="logs.table.level">Level</Translate>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loggers.filter(filterFn).map((logger, i) => (
            <tr key={`log-row-${i}`}>
              <td>
                <small>{logger.name}</small>
              </td>
              <td>
                {LEVELS.map(({ level, variant }) => (
                  <button
                    key={level}
                    disabled={isFetching}
                    onClick={changeLevel(logger.name, level)}
                    className={getClassName(logger.level, level, variant)}
                  >
                    {level}
                  </button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LogsPage;
