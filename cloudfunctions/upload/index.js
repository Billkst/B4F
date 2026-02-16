// @file cloudfunctions/upload/index.js
// @desc 图片上传与处理云函数
// @author AI_Architect
// @date 2026-02-16

const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'getTempUrl':
        return await getTempUrl(data);
      case 'deleteFile':
        return await deleteFile(data);
      case 'batchDelete':
        return await batchDelete(data);
      default:
        return { code: -1, message: '未知操作' };
    }
  } catch (error) {
    console.error('Upload function error:', error);
    return { code: -1, message: error.message };
  }
};

/**
 * 获取文件临时访问链接
 */
async function getTempUrl(data) {
  const { fileList } = data;
  
  if (!fileList || !Array.isArray(fileList) || fileList.length === 0) {
    return { code: -1, message: '文件列表不能为空' };
  }
  
  if (fileList.length > 50) {
    return { code: -1, message: '单次最多获取50个文件链接' };
  }
  
  const res = await cloud.getTempFileURL({
    fileList: fileList.map(file => ({
      fileID: file.fileID,
      maxAge: file.maxAge || 7200 // 默认2小时
    }))
  });
  
  return {
    code: 0,
    data: res.fileList.map(item => ({
      fileID: item.fileID,
      tempFileURL: item.tempFileURL,
      status: item.status,
      errMsg: item.errMsg
    }))
  };
}

/**
 * 删除单个文件
 */
async function deleteFile(data) {
  const { fileID } = data;
  
  if (!fileID) {
    return { code: -1, message: '文件ID不能为空' };
  }
  
  // 检查文件是否被使用
  const dishRes = await db.collection('dishes').where({
    image: fileID
  }).count();
  
  if (dishRes.total > 0) {
    return {
      code: -1,
      message: '该图片正在被菜品使用，无法删除'
    };
  }
  
  await cloud.deleteFile({
    fileList: [fileID]
  });
  
  return {
    code: 0,
    message: '删除成功'
  };
}

/**
 * 批量删除文件
 */
async function batchDelete(data) {
  const { fileList } = data;
  
  if (!fileList || !Array.isArray(fileList) || fileList.length === 0) {
    return { code: -1, message: '文件列表不能为空' };
  }
  
  if (fileList.length > 50) {
    return { code: -1, message: '单次最多删除50个文件' };
  }
  
  // 检查是否有文件被使用
  const usedFiles = [];
  for (const fileID of fileList) {
    const dishRes = await db.collection('dishes').where({
      image: fileID
    }).count();
    
    if (dishRes.total > 0) {
      usedFiles.push(fileID);
    }
  }
  
  if (usedFiles.length > 0) {
    return {
      code: -1,
      message: `以下文件正在被使用，无法删除: ${usedFiles.join(', ')}`
    };
  }
  
  await cloud.deleteFile({ fileList });
  
  return {
    code: 0,
    message: `成功删除 ${fileList.length} 个文件`
  };
}