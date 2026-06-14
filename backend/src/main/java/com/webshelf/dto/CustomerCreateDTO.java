package com.webshelf.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerCreateDTO {

    @NotBlank(message = "Nome é obrigatório")
    @Size(min = 3, max = 100, message = "Nome deve ter entre 3 e 100 caracteres")
    private String name;

    @NotBlank(message = "Email é obrigatório")
    @Email(message = "Email inválido")
    private String email;

    @NotBlank(message = "CPF é obrigatório")
    @Size(min = 11, max = 14, message = "CPF deve ter 11 дígitos")
    private String cpf;

    @NotBlank(message = "Tipo de telefone é obrigatório")
    private String phoneType;

    @NotBlank(message = "DDD é obrigatório")
    @Size(min = 2, max = 2, message = "DDD deve ter 2 dígitos")
    @Pattern(regexp = "\\d{2}", message = "DDD deve conter apenas dígitos")
    private String phoneDdd;

    @NotBlank(message = "Número de telefone é obrigatório")
    @Size(min = 8, max = 9, message = "Telefone deve ter 8 ou 9 dígitos")
    @Pattern(regexp = "\\d+", message = "Telefone deve conter apenas dígitos")
    private String phoneNumber;

    @NotBlank(message = "Senha é obrigatória")
    @Size(min = 8, message = "Senha deve ter mínimo 8 caracteres")
    @Pattern(
        regexp = "^(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9]).*$",
        message = "Senha deve conter maiúscula, minúscula e caractere especial"
    )
    private String password;

    @NotBlank(message = "Confirmação de senha é obrigatória")
    private String confirmPassword;
}