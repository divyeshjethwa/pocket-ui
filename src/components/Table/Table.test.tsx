import { act, fireEvent, render, screen, userEvent, within } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeProvider } from '../../theme';
import { Button } from '../Button';
import { makeContacts, type Contact } from './stories/sampleData';
import { Table } from './Table';
import type { TableColumn, TableProps } from './types';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

const contacts = makeContacts(30);

const columns: TableColumn<Contact>[] = [
  { id: 'name', header: 'Name', accessor: 'name', sortable: true, mobile: 'title' },
  { id: 'email', header: 'Email', accessor: 'email', mobile: 'subtitle' },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    sortable: true,
    mobile: 'badge',
    filter: {
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Invited', value: 'invited' },
        { label: 'Blocked', value: 'blocked' },
      ],
    },
  },
  { id: 'company', header: 'Company', accessor: 'company' },
];

function renderTable(props: Partial<TableProps<Contact>> = {}) {
  return render(
    <ThemeProvider scheme="light">
      <Table
        accessibilityLabel="Contacts"
        data={contacts}
        columns={columns}
        getRowId={(row) => row.id}
        {...props}
      />
    </ThemeProvider>,
  );
}

/**
 * Contact names in the order they're rendered. The table container isn't a single
 * accessibility element on native (that would hide its rows from VoiceOver), so
 * rows are read through their visible text.
 */
function shownNames() {
  return screen.queryAllByText(/^[A-Z][a-z]+ [A-Z][a-z]+$/).map((t) => t.props.children as string);
}

describe('Table', () => {
  it('renders a named table with headers and the first page of rows', async () => {
    await renderTable();

    expect(screen.getByLabelText('Contacts')).toHaveProp('role', 'table');
    for (const header of ['Name', 'Email', 'Status', 'Company']) {
      expect(screen.getByText(header)).toBeOnTheScreen();
    }
    // 10 rows per page by default.
    expect(shownNames()).toHaveLength(10);
    expect(screen.getByText('1–10 of 30')).toBeOnTheScreen();
    expect(screen.getByText('Page 1 of 3')).toBeOnTheScreen();
  });

  it('sorts when a sortable header is pressed', async () => {
    const user = userEvent.setup();
    await renderTable();
    const sortedFirst = [...contacts].sort((a, b) => a.name.localeCompare(b.name))[0]!.name;

    await user.press(screen.getByRole('button', { name: 'Name' }));

    expect(shownNames()[0]).toBe(sortedFirst);
  });

  it('filters rows with the search box and resets to page 1', async () => {
    const user = userEvent.setup();
    await renderTable();
    await user.press(screen.getByRole('button', { name: 'Next page' }));
    // Shown in the footer and also announced to screen readers.
    expect(screen.getAllByText('Page 2 of 3').length).toBeGreaterThan(0);

    const target = contacts[5]!;
    await user.type(screen.getByLabelText('Search Contacts'), target.email);

    expect(screen.getByText(target.email)).toBeOnTheScreen();
    expect(screen.getAllByText('Page 1 of 1').length).toBeGreaterThan(0);
  });

  it('applies a select filter and shows a removable chip', async () => {
    const user = userEvent.setup();
    const blocked = contacts.filter((c) => c.status === 'blocked');
    await renderTable({ initialQuery: { filters: { status: ['blocked'] }, pageSize: 50 } });

    expect(screen.getByText(`1–${blocked.length} of ${blocked.length}`)).toBeOnTheScreen();
    const chip = screen.getByRole('button', { name: 'Remove filter Status: Blocked' });
    await user.press(chip);
    expect(screen.getByText('1–30 of 30')).toBeOnTheScreen();
  });

  it('pages forwards and backwards', async () => {
    const user = userEvent.setup();
    await renderTable();

    await user.press(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('11–20 of 30')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Previous page' }));
    expect(screen.getByText('1–10 of 30')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  });

  it('selects rows, shows the bulk bar and reports the selection', async () => {
    const user = userEvent.setup();
    const onSelectionChange = jest.fn();
    const bulkActions = jest.fn(({ ids }: { ids: string[] }) => (
      <Button size="sm">{`Delete ${ids.length}`}</Button>
    ));
    await renderTable({ selectable: true, onSelectionChange, bulkActions });

    await user.press(screen.getByRole('checkbox', { name: `Select ${contacts[0]!.name}` }));

    expect(screen.getByText('1 selected')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Delete 1' })).toBeOnTheScreen();
    expect(onSelectionChange).toHaveBeenLastCalledWith([contacts[0]!.id], [contacts[0]]);

    await user.press(screen.getByRole('button', { name: 'Clear selection' }));
    expect(screen.queryByText('1 selected')).not.toBeOnTheScreen();
  });

  it('selects every row on the page with the header checkbox', async () => {
    const user = userEvent.setup();
    await renderTable({ selectable: true });

    await user.press(screen.getByRole('checkbox', { name: 'Select all rows on this page' }));

    expect(screen.getByText('10 selected')).toBeOnTheScreen();
  });

  it('calls onRowPress from the row button', async () => {
    const user = userEvent.setup();
    const onRowPress = jest.fn();
    await renderTable({ onRowPress });

    await user.press(screen.getByRole('button', { name: contacts[0]!.name }));

    expect(onRowPress).toHaveBeenCalledWith(contacts[0]);
  });

  it('expands a row to show its details', async () => {
    const user = userEvent.setup();
    await renderTable({ renderExpanded: (row) => <Text>{`Notes for ${row.name}`}</Text> });
    const name = contacts[0]!.name;

    expect(screen.queryByText(`Notes for ${name}`)).not.toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: `Show details for ${name}` }));
    expect(screen.getByText(`Notes for ${name}`)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `Hide details for ${name}` })).toBeExpanded();
  });

  it('marks the table busy and hides rows while loading', async () => {
    await renderTable({ loading: true });

    expect(screen.getByLabelText('Contacts')).toHaveProp('aria-busy', true);
    expect(screen.queryByText(contacts[0]!.name)).not.toBeOnTheScreen();
  });

  it('shows the empty state when there is no data', async () => {
    await renderTable({
      data: [],
      emptyState: { title: 'No contacts yet', action: <Button>Import</Button> },
    });

    expect(screen.getByText('No contacts yet')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Import' })).toBeOnTheScreen();
  });

  it('shows "no results" with a way back when search matches nothing', async () => {
    const user = userEvent.setup();
    await renderTable();

    await user.type(screen.getByLabelText('Search Contacts'), 'zzzz-no-match');
    expect(screen.getByText('No matching results')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getByText('1–10 of 30')).toBeOnTheScreen();
  });

  it('shows an error with a Retry button', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    await renderTable({ data: [], error: 'Server unavailable', onRetry });

    expect(screen.getByText("Couldn't load this table")).toBeOnTheScreen();
    expect(screen.getByText('Server unavailable')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  describe('server mode', () => {
    it('reports the query on mount and on sort, and keeps the given order', async () => {
      const user = userEvent.setup();
      const onQueryChange = jest.fn();
      const page = contacts.slice(0, 10);
      await renderTable({ mode: 'server', data: page, totalRows: 240, onQueryChange });

      expect(onQueryChange).toHaveBeenLastCalledWith({
        sort: [],
        filters: {},
        search: '',
        pageIndex: 0,
        pageSize: 10,
      });
      expect(screen.getByText('1–10 of 240')).toBeOnTheScreen();

      await user.press(screen.getByRole('button', { name: 'Name' }));
      expect(onQueryChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: [{ id: 'name', desc: false }], pageIndex: 0 }),
      );
      // The server sorts; the table shows data in the order it was given.
      expect(shownNames()[0]).toBe(page[0]!.name);
    });

    it('debounces search before reporting it', async () => {
      jest.useFakeTimers();
      const onQueryChange = jest.fn();
      await renderTable({
        mode: 'server',
        data: contacts.slice(0, 10),
        totalRows: 240,
        onQueryChange,
      });

      await fireEvent.changeText(screen.getByLabelText('Search Contacts'), 'ava');
      expect(onQueryChange).not.toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'ava' }),
      );
      await act(async () => {
        jest.advanceTimersByTime(350);
      });
      expect(onQueryChange).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'ava' }));
      jest.useRealTimers();
    });
  });

  it('switches to cards below the mobile breakpoint', async () => {
    await renderTable({ testID: 'contacts' });

    await fireEvent(screen.getByTestId('contacts'), 'layout', {
      nativeEvent: { layout: { width: 375, height: 800, x: 0, y: 0 } },
    });

    const list = screen.getByLabelText('Contacts');
    expect(list).toHaveProp('role', 'list');
    expect(shownNames()).toHaveLength(10);
    expect(within(list).getAllByText('Company:')).toHaveLength(10);
    expect(screen.getByText('Showing 10 of 30')).toBeOnTheScreen();
  });

  it('tells custom cells which layout they are in', async () => {
    const cell = jest.fn((_row: Contact, value: unknown) => <Text>{String(value)}</Text>);
    const withCell: TableColumn<Contact>[] = [
      columns[0]!,
      { id: 'company', header: 'Company', accessor: 'company', cell },
    ];
    await renderTable({ columns: withCell, testID: 'contacts' });
    expect(cell).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), {
      layout: 'table',
    });

    await fireEvent(screen.getByTestId('contacts'), 'layout', {
      nativeEvent: { layout: { width: 375, height: 800, x: 0, y: 0 } },
    });
    expect(cell).toHaveBeenLastCalledWith(expect.anything(), expect.anything(), {
      layout: 'card',
      role: 'meta',
    });
  });
});
