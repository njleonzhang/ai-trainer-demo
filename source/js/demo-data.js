let hintIndex = 0;

const DEMO_HINTS = [
  null,
  {
    codePattern: 'struct',
    hint: { type: 'hint', category: '鼓励', message: '结构体定义得很好！结构体是C语言组织复杂数据的基础。下一步考虑如何用数组存储多个学生的信息？', line: null }
  },
  {
    codePattern: 'scanf',
    hint: { type: 'hint', category: '逻辑', message: '使用 scanf 时要注意检查返回值，确认是否成功读取了数据。另外，考虑一下如果输入的数据超出数组容量怎么办？', line: null }
  },
  {
    codePattern: 'for',
    hint: { type: 'hint', category: '风格', message: '循环逻辑清晰！不过在C语言中，通常建议在 for 循环外部声明循环变量（除非使用 C99 标准）。', line: null }
  },
  {
    codePattern: 'sort|冒泡|bubble',
    hint: { type: 'hint', category: '逻辑', message: '排序算法的核心是比较和交换。你的冒泡排序实现思路正确！思考一下，这个算法的时间复杂度是多少？有没有更高效的排序方式？', line: null }
  },
  {
    codePattern: 'strcmp',
    hint: { type: 'hint', category: '鼓励', message: '字符串比较用了 strcmp，这个选择很对。记得 strcmp 返回 0 表示相等，不要和 == 搞混哦。', line: null }
  },
  {
    codePattern: 'main',
    hint: { type: 'hint', category: '鼓励', message: '主函数结构清晰，各功能模块调用有序。现在考虑一下用户体验：是否需要在每个操作前给出菜单提示？', line: null }
  }
];

export function getDemoHint(code) {
  for (let i = hintIndex + 1; i < DEMO_HINTS.length; i++) {
    const item = DEMO_HINTS[i];
    if (!item.codePattern) continue;
    const regex = new RegExp(item.codePattern, 'i');
    if (regex.test(code)) {
      hintIndex = i;
      return item.hint;
    }
  }
  return null;
}

const DEMO_CHAT_REPLIES = {
  'strcmp': '很好的问题！strcmp 函数用于比较两个字符串。它的返回值是整数：返回 0 表示相等，返回正数表示第一个字符串大于第二个，返回负数表示第一个小于第二个。\n\n试试看：如果你要查找一个学生，可以先遍历数组，用 strcmp 比较每个学生的姓名和你要找的名字，返回 0 的那个就是目标学生。你能写出这部分的代码骨架吗？',

  '排序': '排序是编程中最常见的操作之一。对于学生成绩排序，你有两个不错的选择：\n\n1. **冒泡排序**：简单易懂，适合初学者，时间复杂度 O(n²)\n2. **选择排序**：同样直观，每次选出最大/最小值\n\n从冒泡排序开始吧！思路是：每次比较相邻两个学生的成绩，如果顺序不对就交换。试试画出流程图，然后再写代码？',

  'default': '这是一个很好的思路！不过在直接动手写代码之前，先想想：这个功能的输入是什么？输出是什么？需要处理哪些边界情况？把这些问题想清楚了，代码会写得更顺畅。'
};

export function getDemoChatReply(message) {
  const lower = message.toLowerCase();
  if (lower.includes('strcmp') || lower.includes('字符串比较')) {
    return DEMO_CHAT_REPLIES['strcmp'];
  }
  if (lower.includes('排序') || lower.includes('sort')) {
    return DEMO_CHAT_REPLIES['排序'];
  }
  return DEMO_CHAT_REPLIES['default'];
}

export function getDemoReport(code) {
  return {
    type: 'report',
    knowledgeAssessments: [
      { point: '结构体定义与使用', level: 'mastered' },
      { point: '数组操作', level: 'mastered' },
      { point: '排序算法（冒泡/选择）', level: 'partial' },
      { point: '字符串比较 strcmp', level: 'partial' },
      { point: '函数封装与模块化', level: 'weak' }
    ],
    highlights: '代码整体结构清晰，结构体定义规范，主函数各功能模块调用有序。排序算法实现基本正确，能完成成绩的降序排列。输入输出格式良好，用户体验考虑周全。',
    weaknesses: '冒泡排序在数据量较大时效率偏低，可考虑学习更高效的排序算法。函数封装可以进一步加强——目前部分逻辑写在 main 函数中，抽取为独立函数会更清晰。strcmp 的使用需要更多练习，特别是返回值判断的细节。',
    suggestions: '1. 尝试将排序逻辑抽取为独立的 sortStudents 函数\n2. 学习选择排序或快速排序作为冒泡排序的替代\n3. 练习更多字符串处理相关的题目\n4. 考虑添加数据持久化功能（文件读写）',
    summary: '同学，你这次实训完成得很好！你已经掌握了结构体和数组的基本用法，排序算法的实现也基本正确。接下来建议在代码模块化和算法效率上多下功夫。继续保持这个学习节奏，你的C语言水平一定会越来越扎实！'
  };
}
