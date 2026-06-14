package com.webshelf.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerProfileMediaDTO {

    private String avatarPhoto;
    private String profileBannerPhoto;
}
