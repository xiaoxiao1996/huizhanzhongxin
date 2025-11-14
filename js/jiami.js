 //密码加密流程  1、密钥使用MD5加密  2、 截取加密后的密钥前16位  3、使用AES加密   4 返回base64格式的密文

 var Guid = {
    NewGuid: function () {
        var guid = (this._G() + this._G() + "-" + this._G() + "-" + this._G() + "-" + this._G() + "-" + this._G() + this._G() + this._G()).toUpperCase();
        return guid;
    },
    _G: function () {
        return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
};
function getAES(key, iv, data) { //加密

    var encrypted = getAesString(data, key, iv); //密文
    var encrypted1 = CryptoJS.enc.Utf8.parse(encrypted);
    return encrypted;
}
function getAesString(data, key, iv) {//加密
    var key = CryptoJS.enc.Utf8.parse(key);
    var iv = CryptoJS.enc.Utf8.parse(iv);
    var encrypted = CryptoJS.AES.encrypt(data, key,
        {
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
    return encrypted.toString();    //返回的是base64格式的密文
} 
function encryptByDES(value, key) {
    // console.log("Key:"+key);
    var keyValue = hex_md5(key);//密钥使用MD5加密
    // console.log("MD5加密结果：" + keyValue);
    var keyValyeStr = keyValue.substring(0, 16).toUpperCase();//获取前16位
    var iv = CryptoJS.enc.Utf8.parse(keyValyeStr);
    // console.log("前16位：" + keyValyeStr);
    var keyStr = getAES(keyValyeStr, keyValyeStr, value);
    // console.log("加密后数据：" + keyStr);
    return keyStr.toString();
}
