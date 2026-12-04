import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { configurationEndpoints, toConfiguration } from 'app/shared/jhipster/configuration';
import { type ConfigurationSection } from 'app/shared/jhipster/configuration.model';
import { toHealthChecks } from 'app/shared/jhipster/health';
import { type HealthCheck } from 'app/shared/jhipster/health.model';
import { toLogs } from 'app/shared/jhipster/logs';
import { type Log } from 'app/shared/jhipster/logs.model';
import { metricsEndpoints, toMetrics } from 'app/shared/jhipster/metrics';
import { type MetricsSection } from 'app/shared/jhipster/metrics.model';

import administration, {
  changeLogLevel,
  getConfiguration,
  getLoggers,
  getSystemHealth,
  getSystemMetrics,
  setLoggers,
} from './administration.reducer';

vi.mock('app/shared/jhipster/configuration', () => ({ configurationEndpoints: ['properties', 'environment'], toConfiguration: vi.fn() }));
vi.mock('app/shared/jhipster/health', () => ({ healthEndpoint: 'health', toHealthChecks: vi.fn() }));
vi.mock('app/shared/jhipster/logs', () => ({
  loggersEndpoint: 'loggers',
  toLogs: vi.fn(),
  toLevelChange: vi.fn((name: string, level: string) => ({ url: `loggers/${name}`, body: { level } })),
}));
vi.mock('app/shared/jhipster/metrics', () => ({ metricsEndpoints: ['metrics', 'threads'], toMetrics: vi.fn() }));

const backendResponse = { response: 'of the backend' };
const checks: HealthCheck[] = [{ id: 'db', label: { text: 'Database' }, status: { text: 'UP' }, healthy: true }];
const loggers: Log[] = [{ name: 'main', level: 'WARN' }];
const sections: MetricsSection[] = [{ id: 'memory', label: { text: 'Memory' }, blocks: [], tables: [] }];
const configuration: ConfigurationSection[] = [
  { label: { text: 'source' }, columns: [{ text: 'Property' }, { text: 'Value' }], rows: [{ key: 'key', value: 'value' }] },
];
// Each endpoint answers with its own name.
const respond = (url: string) => Promise.resolve({ data: url });

describe('Administration reducer tests', () => {
  function isEmpty(element): boolean {
    if (Array.isArray(element)) {
      return element.length === 0;
    }
    return Object.keys(element).length === 0;
  }

  function expectInitialState(state) {
    expect(state).toMatchObject({
      loading: false,
      errorMessage: null,
      totalItems: 0,
    });
    expect(isEmpty(state.logs.loggers)).toBe(true);
  }

  function testMultipleTypes(types, payload, testFunction, error?) {
    types.forEach(e => {
      testFunction(administration(undefined, { type: e, payload, error }));
    });
  }

  describe('Common', () => {
    it('should return the initial state', () => {
      expectInitialState(administration(undefined, { type: '' }));
    });
  });

  describe('Requests', () => {
    it('should set state to loading', () => {
      testMultipleTypes(
        [getLoggers.pending.type, getSystemHealth.pending.type, getSystemMetrics.pending.type, getConfiguration.pending.type],
        {},
        state => {
          expect(state).toMatchObject({
            errorMessage: null,
            loading: true,
          });
        },
      );
    });
  });

  describe('Failures', () => {
    it('should set state to failed and put an error message in errorMessage', () => {
      testMultipleTypes(
        [getLoggers.rejected.type, getSystemHealth.rejected.type, getSystemMetrics.rejected.type, getConfiguration.rejected.type],
        'something happened',
        state => {
          expect(state).toMatchObject({
            loading: false,
            errorMessage: 'error',
          });
        },
        {
          message: 'error',
        },
      );
    });
  });

  describe('Success', () => {
    it('should update state according to a successful fetch logs request', () => {
      vi.mocked(toLogs).mockReturnValue(loggers);
      const payload = { data: backendResponse };
      const toTest = administration(undefined, { type: getLoggers.fulfilled.type, payload });

      expect(toLogs).toHaveBeenCalledWith(backendResponse);
      expect(toTest).toMatchObject({
        loading: false,
        logs: { loggers },
      });
    });

    it('should update state according to a successful fetch health request', () => {
      vi.mocked(toHealthChecks).mockReturnValue(checks);
      const payload = { data: backendResponse };
      const toTest = administration(undefined, { type: getSystemHealth.fulfilled.type, payload });

      expect(toHealthChecks).toHaveBeenCalledWith(backendResponse);
      expect(toTest).toMatchObject({
        loading: false,
        health: checks,
      });
    });

    it('should update state according to a successful fetch metrics request', () => {
      const payload = sections;
      const toTest = administration(undefined, { type: getSystemMetrics.fulfilled.type, payload });

      expect(toTest).toMatchObject({
        loading: false,
        metrics: payload,
      });
    });

    it('should update state according to a successful fetch configuration request', () => {
      const payload = configuration;
      const toTest = administration(undefined, { type: getConfiguration.fulfilled.type, payload });

      expect(toTest).toMatchObject({
        loading: false,
        configuration: payload,
      });
    });
  });
  describe('Actions', () => {
    const resolvedObject = { value: 'whatever' };
    const getState = vi.fn();
    const dispatch = vi.fn();
    const extra = {};
    beforeEach(() => {
      axios.get = vi.fn().mockResolvedValue(resolvedObject);
      axios.post = vi.fn().mockResolvedValue(resolvedObject);
    });
    it('dispatches FETCH_HEALTH_PENDING and FETCH_HEALTH_FULFILLED actions', async () => {
      const result = await getSystemHealth()(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getSystemHealth.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(getSystemHealth.fulfilled.match(result)).toBe(true);
      expect(result.payload).toBe(resolvedObject);
    });
    it('accepts the health of an unhealthy application', async () => {
      await getSystemHealth()(dispatch, getState, extra);

      const { validateStatus } = vi.mocked(axios.get).mock.calls[0][1]!;
      expect([200, 503, 500].map(status => validateStatus!(status))).toEqual([true, true, false]);
    });
    it('dispatches FETCH_METRICS_PENDING and FETCH_METRICS_FULFILLED actions', async () => {
      vi.mocked(toMetrics).mockReturnValue(sections);
      axios.get = vi.fn().mockImplementation(respond);
      const result = await getSystemMetrics()(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getSystemMetrics.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(getSystemMetrics.fulfilled.match(result)).toBe(true);
      expect(toMetrics).toHaveBeenCalledWith(metricsEndpoints);
      expect(result.payload).toEqual(sections);
    });
    it('dispatches FETCH_LOGS_PENDING and FETCH_LOGS_FULFILLED actions', async () => {
      const result = await getLoggers()(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getLoggers.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(getLoggers.fulfilled.match(result)).toBe(true);
    });
    it('dispatches FETCH_LOGS_CHANGE_LEVEL_PENDING and FETCH_LOGS_CHANGE_LEVEL_FULFILLED actions', async () => {
      const result = await setLoggers({ name: 'ROOT', level: 'DEBUG' })(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: setLoggers.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(setLoggers.fulfilled.match(result)).toBe(true);
    });
    it('changes the level of a logger and loads the loggers again', async () => {
      const thunkDispatch = vi.fn().mockResolvedValue({});

      changeLogLevel('ROOT', 'DEBUG')(thunkDispatch, getState, extra);

      await vi.waitFor(() => expect(thunkDispatch).toHaveBeenCalledTimes(2));
    });
    it('dispatches FETCH_CONFIGURATION_PENDING and FETCH_CONFIGURATION_FULFILLED actions', async () => {
      vi.mocked(toConfiguration).mockReturnValue(configuration);
      axios.get = vi.fn().mockImplementation(respond);
      const result = await getConfiguration()(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getConfiguration.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(getConfiguration.fulfilled.match(result)).toBe(true);
      expect(toConfiguration).toHaveBeenCalledWith(configurationEndpoints);
      expect(result.payload).toEqual(configuration);
    });
  });
});
