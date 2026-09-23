package com.taiyidu.taiyidu.gongsheng.service;

import com.taiyidu.taiyidu.gongsheng.pojo.dto.LoginInfo;
import com.taiyidu.taiyidu.gongsheng.pojo.dto.Register;
import com.taiyidu.taiyidu.gongsheng.pojo.entity.User;
import com.taiyidu.taiyidu.gongsheng.pojo.vo.LoginInfoVo;

public interface LoginService{
    User login(LoginInfo loginInfo);

    User register(Register registerInfo);

    LoginInfoVo getLoginInfo(Long currentId);
}
