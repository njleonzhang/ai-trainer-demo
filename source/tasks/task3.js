const TASK3 = {
  id: 'task3',
  title: '文件读写与词频统计',
  difficulty: 2,
  description: '从文本文件读取内容，统计每个单词出现的频率，结果输出到新文件。练习文件操作和字符串处理。',
  requirements: [
    '从指定文本文件读取全部内容',
    '将文本按空格和标点拆分为单词',
    '统计每个单词出现的次数',
    '按词频降序输出到结果文件',
    '处理文件打开失败等异常情况'
  ],
  knowledgePoints: ['文件读写', '字符串处理', '哈希思想', '排序'],
  starterCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAX_WORDS 1000
#define MAX_LEN 50

// TODO: 定义单词-频率结构体

// TODO: 实现单词拆分

// TODO: 实现词频统计

// TODO: 实现结果排序和输出

int main() {
    // TODO: 打开文件、统计、输出
    return 0;
}`
};

export default TASK3;
