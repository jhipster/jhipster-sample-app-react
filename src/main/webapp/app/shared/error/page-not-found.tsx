import { Alert, Col, Row } from 'react-bootstrap';
import { Translate, translate } from 'react-jhipster';

import PageTitle from 'app/shared/layout/page-title';

const PageNotFound = () => {
  return (
    <div>
      <PageTitle title={translate('error.title')} />
      <Row>
        <Col md="4">
          <span className="hipster img-fluid rounded" />
        </Col>
        <Col md="8">
          <h1>
            <Translate contentKey="error.title">Error page!</Translate>
          </h1>
          <Alert variant="danger">
            <Translate contentKey="error.http.404">The page does not exist.</Translate>
          </Alert>
        </Col>
      </Row>
    </div>
  );
};

export default PageNotFound;
