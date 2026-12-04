import { translate } from 'react-jhipster';
import { Route } from 'react-router';

import ErrorBoundaryRoutes from 'app/shared/error/error-boundary-routes';
import PageTitle from 'app/shared/layout/page-title';

import UserManagement from './user-management';
import UserManagementDetail from './user-management-detail';
import UserManagementUpdate from './user-management-update';

const UserManagementRoutes = () => (
  <>
    <PageTitle title={translate('userManagement.home.title')} />
    <ErrorBoundaryRoutes>
      <Route index element={<UserManagement />} />
      <Route path="new" element={<UserManagementUpdate />} />
      <Route path=":id">
        <Route index element={<UserManagementDetail />} />
        <Route path="edit" element={<UserManagementUpdate />} />
      </Route>
    </ErrorBoundaryRoutes>
  </>
);

export default UserManagementRoutes;
