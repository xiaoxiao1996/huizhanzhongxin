function axiosGet(url, data) {
    return axios({
        method: 'get',
        url: url,
        params: data
    }).then(function (resp) {
        var result = resp.data;
        return result;
    }).catch(resp => {
        console.log("接口报错");
        throw resp; // 重新抛出错误
    });
}
function axiosPost(url,data) {
    axios({
        method: 'post',
        url: url,
        data: data
    }).then(function (resp) {
        // console.log(resp.data);
        var result = resp.data;
        return result;
    }).catch(resp => {
        console.log("接口报错");
    });
}

// // 导出函数供其他文件使用
// window.axiosGet = axiosGet; // 挂载到全局
// window.axiosPost = axiosPost; // 挂载到全局