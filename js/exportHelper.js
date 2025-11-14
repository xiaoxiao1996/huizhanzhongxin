class ExportHelper {
  constructor(data, fileName, chunkSize = 1000, headers = null, excludeFields = []) {
    this.data = data;
    this.fileName = fileName;
    this.chunkSize = chunkSize;
    this.worker = null;
    this.headers = headers;
    this.excludeFields = excludeFields;
  }

  // 分页导出方法
  async exportInChunks(onProgress) {
    const totalChunks = Math.ceil(this.data.length / this.chunkSize);
    let workbook = XLSX.utils.book_new();
    const headers = this.headers || [];
    for (let i = 0; i < totalChunks; i++) {
      const start = i * this.chunkSize;
      const end = start + this.chunkSize;
      const chunk = this.data.slice(start, end);
      // 添加索引列并过滤不需要的字段
      const indexedChunk = chunk.map((item, idx) => {
        const filteredItem = {...item};
        this.excludeFields.forEach(field => delete filteredItem[field]);
        return {
          index: (start + idx + 1),
          ...filteredItem
        };
      });
      
      // 使用自定义表头创建工作表（过滤掉排除的字段）
      const filteredHeaders = this.headers ? 
        this.headers.filter(h => !this.excludeFields.includes(h.key)) : 
        null;
      
      const worksheet = filteredHeaders ? 
        XLSX.utils.json_to_sheet(indexedChunk, {
          header: filteredHeaders.map(h => h.key)
        }) : 
        XLSX.utils.json_to_sheet(indexedChunk);
      // 设置表头显示文本
      XLSX.utils.sheet_add_aoa(worksheet, [headers.map(h => h.header)], { origin: "A1" });
      // // 添加分页数据到工作簿
      // const worksheet = XLSX.utils.json_to_sheet(chunk);
      XLSX.utils.book_append_sheet(workbook, worksheet, `Page ${i + 1}`);
      
      // 更新进度
      if (onProgress) {
        onProgress({
          current: end > this.data.length ? this.data.length : end,
          total: this.data.length,
          percentage: Math.round((end / this.data.length) * 100)
        });
      }
      
      // 每处理完一个分页让出主线程
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    
    // 最终导出
    XLSX.writeFile(workbook, this.fileName);
    return true;
  }

  // 使用Web Worker导出
  exportWithWorker(onProgress) {
    return new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined') {
        reject(new Error('Web Workers not supported in this browser'));
        return;
      }

      this.worker = new Worker('js/exportWorker.js');
      
      this.worker.onmessage = (e) => {
        if (e.data.type === 'progress' && onProgress) {
          onProgress(e.data.payload);
        } else if (e.data.type === 'done') {
          resolve(true);
        } else if (e.data.type === 'error') {
          reject(e.data.payload);
        }
      };

      this.worker.postMessage({
        data: this.data,
        fileName: this.fileName,
        chunkSize: this.chunkSize,
        headers: this.headers
      });
    });
  }

  // 终止导出
  abort() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      return true;
    }
    return false;
  }
}