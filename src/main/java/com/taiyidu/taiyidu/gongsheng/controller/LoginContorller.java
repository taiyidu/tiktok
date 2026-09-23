package com.taiyidu.taiyidu.gongsheng.controller;

import com.taiyidu.taiyidu.gongsheng.context.BaseContext;
import com.taiyidu.taiyidu.gongsheng.pojo.dto.LoginInfo;
import com.taiyidu.taiyidu.gongsheng.pojo.dto.Register;
import com.taiyidu.taiyidu.gongsheng.pojo.entity.User;
import com.taiyidu.taiyidu.gongsheng.pojo.vo.LoginInfoVo;
import com.taiyidu.taiyidu.gongsheng.pojo.vo.LoginResultVo;
import com.taiyidu.taiyidu.gongsheng.result.Result;
import com.taiyidu.taiyidu.gongsheng.service.LoginService;
import com.taiyidu.taiyidu.gongsheng.config.JwtProperties;
import com.taiyidu.taiyidu.gongsheng.utils.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
public class LoginContorller {
    @Autowired
    private LoginService loginService;
    @Autowired
    private JwtProperties jwtProperties;

    /**
     * 实现登录的接口
     * @param loginInfo 登录信息
     * @return token + username
     */
    @PostMapping("/login")
    public Result<LoginResultVo> Login(@RequestBody LoginInfo loginInfo){
        log.info("[登录接口] 正在登录... 用户名:{}",loginInfo.getUsername());
        log.info("[登录接口] 正在登录... 密码:{}",loginInfo.getPassword());
        log.info("[登录接口] 登录时间:{}", LocalDateTime.now());
        User user = loginService.login(loginInfo);
        //登录成功后，生成jwt令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", user.getId());
        String token = JwtUtil.generateJwt(
                jwtProperties.getAdminSecretKey(),
                jwtProperties.getAdminTtl(),
                claims);

        LoginResultVo loginResultVo = new LoginResultVo(token, user.getUsername());
        log.info("[登录接口] 登录成功... 用户:{}",user);
        return Result.success(loginResultVo);
    }
    @PostMapping("/register")
    public Result register(@RequestBody Register registerInfo){
        log.info("用户注册接口{}",registerInfo);
        log.info("[用户注册接口] 注册时间:{}", LocalDateTime.now());
        User user = loginService.register(registerInfo);

        //注册成功后生成jwt令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put("id", user.getId());
        String token = JwtUtil.generateJwt(
                jwtProperties.getAdminSecretKey(),
                jwtProperties.getAdminTtl(),
                claims);

        LoginResultVo loginResultVo = new LoginResultVo(token, user.getUsername());
        log.info("[登录接口] 登录成功... 用户:{}",user);
        return Result.success(loginResultVo);
    }
    @GetMapping("/info")
    public Result<LoginInfoVo> info(){
        log.info("[用户信息接口] 正在获取用户信息...id:{}",BaseContext.getCurrentId());
        LoginInfoVo loginInfoVo = loginService.getLoginInfo(BaseContext.getCurrentId());
        return Result.success(loginInfoVo);
    }
}
