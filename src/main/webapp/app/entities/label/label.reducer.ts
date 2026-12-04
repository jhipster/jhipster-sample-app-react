import { createAsyncThunk, isFulfilled, isPending } from '@reduxjs/toolkit';
import axios from 'axios';

import { entityUrl } from 'app/shared/jhipster/entity-url';
import { ILabel, defaultValue } from 'app/shared/model/label.model';
import { EntityState, IQueryParams, createEntitySlice, serializeAxiosError } from 'app/shared/reducers/reducer.utils';
import { cleanEntity } from 'app/shared/util/entity-utils';
import { ASC } from 'app/shared/util/pagination.constants';

const initialState: EntityState<ILabel> = {
  loading: false,
  errorMessage: null,
  entities: [],
  entity: defaultValue,
  updating: false,
  updateSuccess: false,
};

const apiUrl = 'api/labels';

// Actions

export const getEntities = createAsyncThunk(
  'label/fetch_entity_list',
  async ({ sort }: IQueryParams) => {
    const requestUrl = `${apiUrl}${sort ? `?sort=${sort}` : ''}`;
    return axios.get<ILabel[]>(requestUrl);
  },
  { serializeError: serializeAxiosError },
);

export const getEntity = createAsyncThunk(
  'label/fetch_entity',
  async (id: string | number) => {
    const requestUrl = entityUrl(apiUrl, id);
    return axios.get<ILabel>(requestUrl);
  },
  { serializeError: serializeAxiosError },
);

export const createEntity = createAsyncThunk(
  'label/create_entity',
  async (entity: ILabel) => axios.post<ILabel>(apiUrl, cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const updateEntity = createAsyncThunk(
  'label/update_entity',
  async (entity: ILabel) => axios.put<ILabel>(entityUrl(apiUrl, entity.id!), cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const partialUpdateEntity = createAsyncThunk(
  'label/partial_update_entity',
  async (entity: ILabel) => axios.patch<ILabel>(entityUrl(apiUrl, entity.id!), cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const deleteEntity = createAsyncThunk(
  'label/delete_entity',
  async (id: string | number) => axios.delete<ILabel>(entityUrl(apiUrl, id)),
  { serializeError: serializeAxiosError },
);

// slice

export const LabelSlice = createEntitySlice({
  name: 'label',
  initialState,
  extraReducers(builder) {
    builder
      .addCase(getEntity.fulfilled, (state, action) => {
        state.loading = false;
        state.entity = action.payload.data;
      })
      .addCase(deleteEntity.fulfilled, state => {
        state.updating = false;
        state.updateSuccess = true;
        state.entity = {};
      })
      .addMatcher(isFulfilled(getEntities), (state, action) => {
        const { data } = action.payload;

        return {
          ...state,
          loading: false,
          entities: data.sort((a, b) => {
            if (!action.meta?.arg?.sort) {
              return 1;
            }
            const [predicate, order] = action.meta.arg.sort.split(',');
            return order === ASC ? (a[predicate] < b[predicate] ? -1 : 1) : b[predicate] < a[predicate] ? -1 : 1;
          }),
        };
      })
      .addMatcher(isFulfilled(createEntity, updateEntity, partialUpdateEntity), (state, action) => {
        state.updating = false;
        state.loading = false;
        state.updateSuccess = true;
        state.entity = action.payload.data;
      })
      .addMatcher(isPending(getEntities, getEntity), state => {
        state.errorMessage = null;
        state.updateSuccess = false;
        state.loading = true;
      })
      .addMatcher(isPending(createEntity, updateEntity, partialUpdateEntity, deleteEntity), state => {
        state.errorMessage = null;
        state.updateSuccess = false;
        state.updating = true;
      });
  },
});

export const { reset } = LabelSlice.actions;

// Reducer
export default LabelSlice.reducer;
