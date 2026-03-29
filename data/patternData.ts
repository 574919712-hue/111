
import { Pattern } from '../types';

export const SAMPLE_PATTERN: Pattern = {
  id: 'poet-scarf',
  name: '诗人围巾 (Poet Scarf)',
  sections: [
    {
      id: 'sec-1',
      title: '1. 建立基础 (Establishment)',
      rows: [
        { id: 1, text: '使用 4.0mm 棒针，起 3 针。', isRS: true },
        { id: 2, text: '行 1 (反面): 所有针目织上针。', isRS: false },
        { id: 3, text: '行 2 (正面): 1 下，右加 1 针，1 下，左加 1 针，1 下。(共 5 针)', isRS: true }
      ]
    },
    {
      id: 'sec-2',
      title: '2. 侧边扩充 (Side Increases)',
      rows: [
        { id: 1, text: '行 1 (正面): 1 下，滑 1，1 下，加针，织至末尾。', isRS: true },
        { id: 2, text: '行 2 (反面): 全上针织回。', isRS: false },
        { id: 3, text: '重复以上两行共 10 次。' }
      ]
    },
    {
      id: 'sec-3',
      title: '3. 花样 A - 镂空区域',
      rows: [
        { id: 1, text: '按照图表 1 织第 1-8 行。', hasChartRef: 'chart-1', chartRow: 1 },
        { id: 2, text: '继续重复花样 A 直至长度达到 50cm。', hasChartRef: 'chart-1' }
      ]
    },
    {
      id: 'sec-4',
      title: '4. 中间过渡 (Transition)',
      rows: [
        { id: 1, text: '所有针目织搓板针 (正反面均为下针) 4 行。', isRS: true },
        { id: 2, text: '均匀减去 2 针。' }
      ]
    },
    {
      id: 'sec-5',
      title: '5. 收针阶段 (Finishing)',
      rows: [
        { id: 1, text: '以 i-cord 方式弹性收针。', isRS: true },
        { id: 2, text: '断线，藏好线头，进行定型。' }
      ]
    }
  ],
  stitches: [
    { id: 'k', name: '下针 (Knit)', symbol: 'v', description: '最基本的编织针法。' },
    { id: 'p', name: '上针 (Purl)', symbol: '-', description: '反面常见针法。' },
    { id: 'yo', name: '空针 (YO)', symbol: 'o', description: '绕线加针，形成镂空感。' }
  ],
  charts: [
    {
      id: 'chart-1',
      name: '花样 A 镂空图表',
      maxRows: 8,
      maxCols: 10,
      rows: Array.from({ length: 8 }, (_, r) => 
        Array.from({ length: 10 }, (_, c) => ({
          type: 'knit',
          symbol: (r + c) % 3 === 0 ? 'o' : '.'
        }))
      )
    }
  ]
};
