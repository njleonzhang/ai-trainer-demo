const TASK1 = {
  id: 'task1',
  title: '学生成绩管理系统',
  difficulty: 1,
  description: '实现学生成绩的录入、排序和查询功能，涵盖结构体、数组、排序和字符串处理。',
  requirements: [
    '定义学生结构体，包含姓名、学号、成绩',
    '支持输入至少5名学生的信息',
    '按成绩降序排序',
    '按姓名查询学生成绩',
    '主函数演示所有功能模块'
  ],
  knowledgePoints: ['结构体定义', '数组操作', '冒泡排序', '字符串比较'],
  starterCode: `#include <stdio.h>
#include <string.h>

#define MAX_STUDENTS 100

// TODO: 定义学生结构体

// TODO: 实现录入函数

// TODO: 实现排序函数

// TODO: 实现查询函数

int main() {
    // TODO: 编写主函数，演示各功能
    return 0;
}`
};

export default TASK1;
