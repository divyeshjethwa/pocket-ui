import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import {
  Export,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneX,
  Trash,
} from 'phosphor-react-native';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Badge } from '../Badge';
import { Button } from '../Button';
import {
  formatDuration,
  makeCallLogs,
  makeContacts,
  makeProducts,
  makeUsers,
  type CallLog,
  type Contact,
  type Product,
  type User,
} from './stories/sampleData';
import { Table } from './Table';
import type { TableColumn, TableQuery } from './types';

// ---------- Data and columns (module scope = stable inputs) ----------

const contacts = makeContacts();
const callLogs = makeCallLogs();
const products = makeProducts();
const users = makeUsers(240);

const statusTone = { active: 'success', invited: 'primary', blocked: 'danger' } as const;
const statusLabel = { active: 'Active', invited: 'Invited', blocked: 'Blocked' } as const;

const contactColumns: TableColumn<Contact>[] = [
  { id: 'name', header: 'Name', accessor: 'name', sortable: true, width: 200, mobile: 'title' },
  { id: 'email', header: 'Email', accessor: 'email', width: 260, mobile: 'subtitle' },
  { id: 'phone', header: 'Phone', accessor: 'phone', width: 190, searchable: true },
  {
    id: 'company',
    header: 'Company',
    accessor: 'company',
    sortable: true,
    width: 150,
    filter: {
      type: 'select',
      options: [...new Set(contacts.map((c) => c.company))]
        .sort()
        .map((c) => ({ label: c, value: c })),
    },
  },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    sortable: true,
    width: 120,
    mobile: 'badge',
    filter: {
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Invited', value: 'invited' },
        { label: 'Blocked', value: 'blocked' },
      ],
    },
    cell: (row) => <Badge tone={statusTone[row.status]}>{statusLabel[row.status]}</Badge>,
  },
  {
    id: 'lastContacted',
    header: 'Last contacted',
    accessor: 'lastContacted',
    sortable: true,
    width: 220,
    searchable: false,
  },
];

const typeMeta = {
  incoming: { label: 'Incoming', tone: 'neutral', Icon: PhoneIncoming },
  outgoing: { label: 'Outgoing', tone: 'primary', Icon: PhoneOutgoing },
  missed: { label: 'Missed', tone: 'danger', Icon: PhoneX },
} as const;

const callColumns: TableColumn<CallLog>[] = [
  { id: 'name', header: 'Caller', accessor: 'name', sortable: true, width: 190, mobile: 'title' },
  { id: 'number', header: 'Number', accessor: 'number', width: 190, mobile: 'subtitle' },
  {
    id: 'type',
    header: 'Type',
    accessor: 'type',
    sortable: true,
    width: 140,
    mobile: 'badge',
    filter: {
      type: 'select',
      options: [
        { label: 'Incoming', value: 'incoming' },
        { label: 'Outgoing', value: 'outgoing' },
        { label: 'Missed', value: 'missed' },
      ],
    },
    cell: (row) => {
      const { label, tone, Icon } = typeMeta[row.type];
      return (
        <Badge tone={tone} icon={<Icon />}>
          {label}
        </Badge>
      );
    },
  },
  {
    id: 'duration',
    header: 'Duration',
    accessor: 'duration',
    sortable: true,
    width: 120,
    align: 'end',
    searchable: false,
    filter: { type: 'numberRange', unit: 's' },
    cell: (row, _value, { layout }) => (
      <Mono small={layout === 'card'}>{formatDuration(row.duration)}</Mono>
    ),
  },
  { id: 'date', header: 'Date', accessor: 'date', sortable: true, width: 220, searchable: false },
];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const productColumns: TableColumn<Product>[] = [
  { id: 'name', header: 'Product', accessor: 'name', sortable: true, width: 220, mobile: 'title' },
  { id: 'sku', header: 'SKU', accessor: 'sku', width: 120, mobile: 'subtitle' },
  {
    id: 'category',
    header: 'Category',
    accessor: 'category',
    sortable: true,
    width: 140,
    filter: {
      type: 'select',
      options: ['Audio', 'Wearables', 'Accessories', 'Home'].map((c) => ({ label: c, value: c })),
    },
  },
  {
    id: 'price',
    header: 'Price',
    accessor: 'price',
    sortable: true,
    width: 110,
    align: 'end',
    filter: { type: 'numberRange', unit: '$' },
    cell: (row, _value, { layout }) => (
      <Mono small={layout === 'card'}>{money.format(row.price)}</Mono>
    ),
  },
  {
    id: 'stock',
    header: 'Stock',
    accessor: 'stock',
    sortable: true,
    width: 140,
    align: 'end',
    mobile: 'badge',
    cell: (row, _value, { layout }) =>
      row.stock === 0 ? (
        <Badge tone="danger">Out of stock</Badge>
      ) : row.stock < 15 ? (
        <Badge tone="warning">{`Low · ${row.stock}`}</Badge>
      ) : (
        <Mono small={layout === 'card'}>{String(row.stock)}</Mono>
      ),
  },
];

const roleTone = { Admin: 'primary', Editor: 'success', Viewer: 'neutral' } as const;

const userColumns: TableColumn<User>[] = [
  { id: 'name', header: 'Name', accessor: 'name', sortable: true, width: 200, mobile: 'title' },
  {
    id: 'email',
    header: 'Email',
    accessor: 'email',
    sortable: true,
    width: 260,
    mobile: 'subtitle',
  },
  {
    id: 'role',
    header: 'Role',
    accessor: 'role',
    sortable: true,
    width: 120,
    mobile: 'badge',
    filter: {
      type: 'select',
      options: ['Admin', 'Editor', 'Viewer'].map((r) => ({ label: r, value: r })),
    },
    cell: (row) => <Badge tone={roleTone[row.role]}>{row.role}</Badge>,
  },
  { id: 'lastActive', header: 'Last active', accessor: 'lastActive', sortable: true, width: 220 },
];

// ---------- Helpers ----------

/** Tabular numbers; smaller in card meta lines. */
function Mono({ children, small }: { children: ReactNode; small?: boolean }) {
  const theme = useTheme();
  return (
    <Text
      style={{
        color: theme.colors.text,
        fontFamily: theme.typography.families.body,
        fontSize: small ? theme.typography.sizes.xs : theme.typography.sizes.md,
        fontVariant: ['tabular-nums'],
      }}
    >
      {children}
    </Text>
  );
}

function Phone({ children }: { children: ReactNode }) {
  return <View style={{ width: 375, maxWidth: '100%' }}>{children}</View>;
}

// ---------- Meta ----------

const meta = {
  title: 'Components/Table',
  component: Table,
  args: {
    data: [],
    columns: [],
    getRowId: () => '',
    accessibilityLabel: 'Table',
  },
  argTypes: {
    data: { control: false },
    columns: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A reusable data table built on TanStack Table (logic only; all UI and accessibility are PocketUI). Sorting, search, per-column filters and pagination run on the client or your server (`mode="server"` + `onQueryChange`). Selection with a bulk-action bar, row press, expandable rows, resizable columns, sticky header and first column, density and striping. Below 600pt wide, rows become cards laid out by each column\'s `mobile` role.',
      },
    },
  },
} satisfies Meta<typeof Table>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Search, sort, filter, select rows and act on them, press a row. */
export const Contacts: Story = {
  render: () => <ContactsExample />,
};

function ContactsExample({ phone }: { phone?: boolean }) {
  const [data, setData] = useState(contacts);
  const [opened, setOpened] = useState<string | null>(null);
  const table = (
    <Table
      title="Contacts"
      accessibilityLabel="Contacts"
      data={data}
      columns={contactColumns}
      getRowId={(row) => row.id}
      searchPlaceholder="Search name, email or phone"
      selectable
      onRowPress={(row) => setOpened(row.name)}
      bulkActions={({ ids, clear }) => (
        <>
          <Button size="sm" variant="secondary" leftIcon={<Export />}>
            Export
          </Button>
          <Button
            size="sm"
            variant="destructive"
            leftIcon={<Trash />}
            onPress={() => {
              setData((d) => d.filter((c) => !ids.includes(c.id)));
              clear();
            }}
          >
            {`Delete ${ids.length}`}
          </Button>
        </>
      )}
      pageSizeOptions={[10, 25, 50]}
    />
  );
  return (
    <View style={{ gap: 12 }}>
      {phone ? <Phone>{table}</Phone> : table}
      {opened && <StoryNote>{`Opened ${opened}`}</StoryNote>}
    </View>
  );
}

/** Filters by type and duration, expandable rows with call notes. */
export const CallLogs: Story = {
  render: () => <CallLogsExample />,
};

function CallLogsExample({ phone }: { phone?: boolean }) {
  const theme = useTheme();
  const table = (
    <Table
      title="Recent calls"
      accessibilityLabel="Call logs"
      data={callLogs}
      columns={callColumns}
      getRowId={(row) => row.id}
      initialQuery={{ sort: [{ id: 'date', desc: true }] }}
      renderExpanded={(row) => (
        <View style={{ gap: theme.spacing.sm, maxWidth: 520 }}>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.families.body,
              fontSize: theme.typography.sizes.sm,
            }}
          >
            {row.note}
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <Button size="sm" leftIcon={<PhoneCall />}>
              {`Call ${row.name.split(' ')[0]}`}
            </Button>
          </View>
        </View>
      )}
    />
  );
  return phone ? <Phone>{table}</Phone> : table;
}

/** Compact density, striped rows, numeric columns aligned to the end. */
export const Products: Story = {
  render: () => (
    <Table
      title="Inventory"
      accessibilityLabel="Products"
      data={products}
      columns={productColumns}
      getRowId={(row) => row.id}
      density="compact"
      striped
      pageSizeOptions={[25, 50]}
    />
  ),
};

/** Server mode: sort, filter, search and pages are sent to a (simulated) API. */
export const ServerMode: Story = {
  render: () => <ServerExample />,
};

function ServerExample() {
  const [page, setPage] = useState<{ rows: User[]; total: number }>({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [lastQuery, setLastQuery] = useState<TableQuery | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pretend server: filters, sorts and slices the full list after a short delay.
  const onQueryChange = useCallback((query: TableQuery) => {
    setLoading(true);
    setLastQuery(query);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      let rows = users;
      const roles = query.filters.role as string[] | undefined;
      if (roles?.length) rows = rows.filter((u) => roles.includes(u.role));
      if (query.search) {
        const q = query.search.toLowerCase();
        rows = rows.filter((u) => u.name.toLowerCase().includes(q) || u.email.includes(q));
      }
      const sort = query.sort[0];
      if (sort) {
        rows = [...rows].sort((a, b) => {
          const av = a[sort.id as keyof User];
          const bv = b[sort.id as keyof User];
          const cmp = av < bv ? -1 : av > bv ? 1 : 0;
          return sort.desc ? -cmp : cmp;
        });
      }
      const start = query.pageIndex * query.pageSize;
      setPage({ rows: rows.slice(start, start + query.pageSize), total: rows.length });
      setLoading(false);
    }, 600);
  }, []);

  return (
    <View style={{ gap: 12 }}>
      <Table
        title="Users"
        accessibilityLabel="Users"
        mode="server"
        data={page.rows}
        totalRows={page.total}
        loading={loading}
        onQueryChange={onQueryChange}
        columns={userColumns}
        getRowId={(row) => row.id}
        pageSizeOptions={[10, 25, 50]}
      />
      {lastQuery && <StoryNote>{`Last request: ${JSON.stringify(lastQuery)}`}</StoryNote>}
    </View>
  );
}

export const Loading: Story = {
  render: () => (
    <Table
      accessibilityLabel="Contacts"
      title="Contacts"
      data={[]}
      columns={contactColumns}
      getRowId={(r) => r.id}
      loading
      selectable
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <Table
      accessibilityLabel="Contacts"
      title="Contacts"
      data={[]}
      columns={contactColumns}
      getRowId={(r) => r.id}
      emptyState={{
        title: 'No contacts yet',
        description: 'Contacts you add or import will appear here.',
        action: <Button>Import contacts</Button>,
      }}
    />
  ),
};

export const ErrorState: Story = {
  name: 'Error',
  render: () => (
    <Table
      accessibilityLabel="Call logs"
      title="Recent calls"
      data={[]}
      columns={callColumns}
      getRowId={(r) => r.id}
      error="The server didn't respond. Check your connection and try again."
      onRetry={() => {}}
    />
  ),
};

/** Below 600pt, rows become cards. */
export const PhoneContacts: Story = {
  render: () => <ContactsExample phone />,
};

/** Phone layout with expandable rows. */
export const PhoneCallLogs: Story = {
  render: () => <CallLogsExample phone />,
};

function StoryNote({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <Text
      style={{
        color: theme.colors.textMuted,
        fontFamily: theme.typography.families.body,
        fontSize: theme.typography.sizes.xs,
      }}
    >
      {children}
    </Text>
  );
}
