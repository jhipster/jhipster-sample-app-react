import { translate } from 'react-jhipster';
import { Route } from 'react-router';

import ErrorBoundaryRoutes from 'app/shared/error/error-boundary-routes';
import PageTitle from 'app/shared/layout/page-title';

import Operation from './operation';
import OperationDetail from './operation-detail';
import OperationUpdate from './operation-update';

const OperationRoutes = () => (
  <>
    <PageTitle title={translate('jhipsterSampleApplicationReactApp.operation.home.title')} />
    <ErrorBoundaryRoutes>
      <Route index element={<Operation />} />
      <Route path="new" element={<OperationUpdate />} />
      <Route path=":id">
        <Route index element={<OperationDetail />} />
        <Route path="edit" element={<OperationUpdate />} />
      </Route>
    </ErrorBoundaryRoutes>
  </>
);

export default OperationRoutes;
