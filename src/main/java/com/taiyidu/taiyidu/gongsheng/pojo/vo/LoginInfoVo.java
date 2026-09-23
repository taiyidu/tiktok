package com.taiyidu.taiyidu.gongsheng.pojo.vo;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class LoginInfoVo {
    private Long id;
    private String username;
    private String password;
    private LocalDateTime createTime;
    private String email;
}
