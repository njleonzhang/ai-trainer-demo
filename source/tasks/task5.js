const TASK5 = {
  id: 'task5',
  title: '学生信息数据库（结构体数组）',
  difficulty: 3,
  description: '基于结构体数组实现一个简单的学生信息管理系统，支持CRUD全部操作，数据可持久化到文件。',
  requirements: [
    '定义学生结构体（姓名、学号、年龄、专业、成绩）',
    '实现增加、删除、修改、查询四个核心功能',
    '支持按学号精确查询和按姓名模糊查询',
    '程序启动时从文件加载数据，退出时保存',
    '提供命令行菜单界面'
  ],
  knowledgePoints: ['结构体数组', '文件持久化', 'CRUD操作', '菜单设计'],
  starterCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_STUDENTS 200
#define DATA_FILE "students.dat"

// TODO: 定义学生结构体

// TODO: 实现加载数据

// TODO: 实现保存数据

// TODO: 实现CRUD函数

int main() {
    // TODO: 加载数据，显示菜单，处理用户选择
    return 0;
}`
};

export default TASK5;
