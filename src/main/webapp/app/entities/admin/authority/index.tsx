import { translate } from 'react-jhipster';
import { Route } from 'react-router';

import ErrorBoundaryRoutes from 'app/shared/error/error-boundary-routes';
import PageTitle from 'app/shared/layout/page-title';

import Authority from './authority';
import AuthorityDetail from './authority-detail';
import AuthorityUpdate from './authority-update';

const AuthorityRoutes = () => (
  <>
    <PageTitle title={translate('jhipsterSampleApplicationReactApp.adminAuthority.home.title')} />
    <ErrorBoundaryRoutes>
      <Route index element={<Authority />} />
      <Route path="new" element={<AuthorityUpdate />} />
      <Route path=":id">
        <Route index element={<AuthorityDetail />} />
        <Route path="edit" element={<AuthorityUpdate />} />
      </Route>
    </ErrorBoundaryRoutes>
  </>
);

export default AuthorityRoutes;
