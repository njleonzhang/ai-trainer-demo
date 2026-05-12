const TASK4 = {
  id: 'task4',
  title: '简易计算器',
  difficulty: 1,
  description: '实现一个支持四则运算的控制台计算器，练习函数封装和基本的输入处理。',
  requirements: [
    '支持加、减、乘、除四种运算',
    '每个运算封装为独立函数',
    '用户输入格式：数字 运算符 数字（如 3 + 5）',
    '除数为0时给出错误提示',
    '支持连续计算（计算完一次后可继续输入）'
  ],
  knowledgePoints: ['函数封装', 'switch分支', '输入解析', '错误处理'],
  starterCode: `#include <stdio.h>

// TODO: 实现加法函数

// TODO: 实现减法函数

// TODO: 实现乘法函数

// TODO: 实现除法函数（含除0检查）

int main() {
    // TODO: 循环读取输入，调用对应函数
    return 0;
}`
};

export default TASK4;
