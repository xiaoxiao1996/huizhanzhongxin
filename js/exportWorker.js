// 导入xlsx.js库
importScripts('js/xlsx.js');

self.onmessage = function(e) {
  const { data, fileName, chunkSize, headers } = e.data;
  const total = data.length;
  let processed = 0;
  let workbook = XLSX.utils.book_new();

  try {
    // 分页处理数据
    for (let i = 0; i < Math.ceil(total / chunkSize); i++) {
      const start = i * chunkSize;
      const end = Math.min(start + chunkSize, total);
      const chunk = data.slice(start, end);
      
      // 添加索引列
      const indexedChunk = chunk.map((item, idx) => ({
        index: (start + idx + 1),
        ...item
      }));
      
      // 使用自定义表头创建工作表
      const worksheet = XLSX.utils.json_to_sheet(indexedChunk, {
        header: headers.map(h => h.key)
      });
      
      // 设置表头显示文本
      XLSX.utils.sheet_add_aoa(worksheet, [headers.map(h => h.header)], { origin: "A1" });
      
      XLSX.utils.book_append_sheet(workbook, worksheet, `Page ${i + 1}`);
      
      // 更新进度
      processed = end;
      self.postMessage({
        type: 'progress',
        payload: {
          current: processed,
          total: total,
          percentage: Math.round((processed / total) * 100)
        }
      });
    }

    // 生成最终文件
    const fileContent = XLSX.write(workbook, { type: 'array' });
    
    // 通知主线程完成
    self.postMessage({
      type: 'done',
      payload: fileContent
    });

  } catch (error) {
    self.postMessage({
      type: 'error',
      payload: error.message
    });
  }
};