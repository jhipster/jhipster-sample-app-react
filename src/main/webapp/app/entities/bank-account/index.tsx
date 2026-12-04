import { translate } from 'react-jhipster';
import { Route } from 'react-router';

import ErrorBoundaryRoutes from 'app/shared/error/error-boundary-routes';
import PageTitle from 'app/shared/layout/page-title';

import BankAccount from './bank-account';
import BankAccountDetail from './bank-account-detail';
import BankAccountUpdate from './bank-account-update';

const BankAccountRoutes = () => (
  <>
    <PageTitle title={translate('jhipsterSampleApplicationReactApp.bankAccount.home.title')} />
    <ErrorBoundaryRoutes>
      <Route index element={<BankAccount />} />
      <Route path="new" element={<BankAccountUpdate />} />
      <Route path=":id">
        <Route index element={<BankAccountDetail />} />
        <Route path="edit" element={<BankAccountUpdate />} />
      </Route>
    </ErrorBoundaryRoutes>
  </>
);

export default BankAccountRoutes;
