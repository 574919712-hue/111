
export enum ViewMode {
  SECTIONS = 'sections',
  STITCHES = 'stitches',
  CHARTS = 'charts'
}

export interface Stitch {
  id: string;
  name: string;
  symbol?: string;
  description: string;
  imageUrl?: string;
}

export interface ChartCell {
  type: string;
  symbol: string;
}

export interface Chart {
  id: string;
  name: string;
  rows: ChartCell[][];
  maxRows: number;
  maxCols: number;
}

export interface RowData {
  id: number;
  text: string;
  isRS?: boolean; 
  hasChartRef?: string;
  chartRow?: number;
}

export interface Section {
  id: string;
  title: string;
  rows: RowData[];
}

export interface Pattern {
  id: string;
  name: string;
  sections: Section[];
  stitches: Stitch[];
  charts: Chart[];
}

export interface Project {
  id: string;
  pattern: Pattern;
  currentSectionId: string;
  currentRowIndex: number;
  lastUpdated: number;
}
