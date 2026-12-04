import { createAsyncThunk, isFulfilled, isPending } from '@reduxjs/toolkit';
import axios from 'axios';

import { entityUrl } from 'app/shared/jhipster/entity-url';
import { IUserManagement, defaultValue } from 'app/shared/model/admin/user-management.model';
import { EntityState, IQueryParams, createEntitySlice, serializeAxiosError } from 'app/shared/reducers/reducer.utils';
import { cleanEntity } from 'app/shared/util/entity-utils';

const initialState: EntityState<IUserManagement> = {
  loading: false,
  errorMessage: null,
  entities: [],
  entity: defaultValue,
  updating: false,
  totalItems: 0,
  updateSuccess: false,
};

const apiUrl = 'api/admin/users';

// Actions

export const getEntities = createAsyncThunk(
  'userManagement/fetch_entity_list',
  async ({ page, size, sort }: IQueryParams) => {
    const requestUrl = `${apiUrl}${sort ? `?page=${page}&size=${size}&sort=${sort}` : ''}`;
    return axios.get<IUserManagement[]>(requestUrl);
  },
  { serializeError: serializeAxiosError },
);

export const getEntity = createAsyncThunk(
  'userManagement/fetch_entity',
  async (id: string | number) => {
    const requestUrl = entityUrl(apiUrl, id);
    return axios.get<IUserManagement>(requestUrl);
  },
  { serializeError: serializeAxiosError },
);

export const createEntity = createAsyncThunk(
  'userManagement/create_entity',
  async (entity: IUserManagement) => axios.post<IUserManagement>(apiUrl, cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const updateEntity = createAsyncThunk(
  'userManagement/update_entity',
  async (entity: IUserManagement) => axios.put<IUserManagement>(entityUrl(apiUrl, entity.login!), cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const partialUpdateEntity = createAsyncThunk(
  'userManagement/partial_update_entity',
  async (entity: IUserManagement) => axios.patch<IUserManagement>(entityUrl(apiUrl, entity.login!), cleanEntity(entity)),
  { serializeError: serializeAxiosError },
);

export const deleteEntity = createAsyncThunk(
  'userManagement/delete_entity',
  async (id: string | number) => axios.delete<IUserManagement>(entityUrl(apiUrl, id)),
  { serializeError: serializeAxiosError },
);

// slice

export const UserManagementSlice = createEntitySlice({
  name: 'userManagement',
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
        const { data, headers } = action.payload;

        return {
          ...state,
          loading: false,
          entities: data,
          totalItems: Number.parseInt(headers['x-total-count'], 10),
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

export const { reset } = UserManagementSlice.actions;

// Reducer
export default UserManagementSlice.reducer;
