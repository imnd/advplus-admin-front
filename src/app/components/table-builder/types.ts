export type CellData = {
  item: Record<string, Record<'text', string>>
  field: {
    depends: {
      field: string
    }
    component: string
    badges?: Badges
  };
  value?: Value
}

export type Value = {
  value?: string
  text?: string
};

export type Badges = Record<string, string>;

export type Tooltip = {
  text: string
  isHtml: boolean
};

export interface TableHeader {
  key: string;
  label: string;
  shownOnTable: boolean;
  tdClass?: string;
  thClass?: string;
}
