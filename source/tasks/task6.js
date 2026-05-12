const TASK6 = {
  id: 'task6',
  title: '迷宫求解（BFS/DFS）',
  difficulty: 3,
  description: '用二维数组表示迷宫，实现广度优先或深度优先搜索算法找到从入口到出口的最短路径。',
  requirements: [
    '用二维数组（0通路/1墙壁）定义迷宫',
    '实现BFS或DFS算法搜索路径',
    '在控制台打印迷宫和找到的路径（用特殊符号标记）',
    '如果无解，输出提示信息',
    '支持从文件读取迷宫地图'
  ],
  knowledgePoints: ['二维数组', 'BFS/DFS算法', '队列/栈', '路径回溯'],
  starterCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SIZE 20

// 迷宫地图（0=通路, 1=墙壁）
int maze[MAX_SIZE][MAX_SIZE];
int rows, cols;

// TODO: 实现从文件加载迷宫

// TODO: 实现BFS搜索最短路径

// TODO: 实现打印迷宫和路径

int main() {
    // TODO: 加载迷宫，搜索路径，打印结果
    return 0;
}`
};

export default TASK6;
