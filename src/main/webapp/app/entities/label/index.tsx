import { translate } from 'react-jhipster';
import { Route } from 'react-router';

import ErrorBoundaryRoutes from 'app/shared/error/error-boundary-routes';
import PageTitle from 'app/shared/layout/page-title';

import Label from './label';
import LabelDetail from './label-detail';
import LabelUpdate from './label-update';

const LabelRoutes = () => (
  <>
    <PageTitle title={translate('jhipsterSampleApplicationReactApp.label.home.title')} />
    <ErrorBoundaryRoutes>
      <Route index element={<Label />} />
      <Route path="new" element={<LabelUpdate />} />
      <Route path=":id">
        <Route index element={<LabelDetail />} />
        <Route path="edit" element={<LabelUpdate />} />
      </Route>
    </ErrorBoundaryRoutes>
  </>
);

export default LabelRoutes;
