import { useState } from 'react';
import { Badge, Button, Card, FormControl, Modal, Table } from 'react-bootstrap';

import { type MetricDetails } from 'app/shared/jhipster/metrics.model';
import { labelText } from 'app/shared/util/label-utils';

export const MetricsDetailsModal = ({ details, handleClose }: { details: MetricDetails; handleClose: () => void }) => {
  const [selectedValue, setSelectedValue] = useState<string>();
  const [term, setTerm] = useState('');
  const [shownItems, setShownItems] = useState<string[]>([]);

  const items = details.items.filter(
    ({ title, value }) => (!selectedValue || value === selectedValue) && title.toLowerCase().includes(term.toLowerCase()),
  );

  const toggle = (title: string) =>
    setShownItems(shown => (shown.includes(title) ? shown.filter(item => item !== title) : [...shown, title]));

  return (
    <Modal show onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{labelText(details.label)}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {details.filters.map(filter => (
          <Badge key={filter.value ?? 'all'} bg={filter.status} className="hand me-1" onClick={() => setSelectedValue(filter.value)}>
            {labelText(filter.label)}&nbsp;
            <Badge pill bg="secondary">
              {filter.count}
            </Badge>
          </Badge>
        ))}
        <div className="mt-2">&nbsp;</div>
        Filter
        <FormControl type="text" value={term} onChange={event => setTerm(event.target.value)} />
        {items.map(item => (
          <div className="pad" key={item.title}>
            <h6>
              <Badge bg={item.status}>{item.value}</Badge>
              &nbsp;{item.title}{' '}
              {item.lines.length > 0 && (
                <a className="hand" onClick={() => toggle(item.title)}>
                  {labelText(shownItems.includes(item.title) ? details.hideLines : details.showLines)}
                </a>
              )}
            </h6>
            {shownItems.includes(item.title) && (
              <Card>
                <Card.Body>
                  {item.lines.map((line, lineIndex) => (
                    <div className="break" key={lineIndex}>
                      <samp>{line}</samp>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            )}
            <Table size="sm" responsive>
              <thead>
                <tr>
                  {details.columns.map((column, columnIndex) => (
                    <th key={columnIndex} scope="col">
                      {labelText(column)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {item.cells.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              </tbody>
            </Table>
          </div>
        ))}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default MetricsDetailsModal;
