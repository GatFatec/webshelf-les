package com.webshelf.controller;

import com.webshelf.dto.CustomerCreateDTO;
import com.webshelf.dto.CustomerDTO;
import com.webshelf.dto.CustomerProfileMediaDTO;
import com.webshelf.dto.LoginDTO;
import com.webshelf.entity.*;
import com.webshelf.service.CouponService;
import com.webshelf.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5500", "http://localhost:5500"})
@RequiredArgsConstructor
@Validated
public class CustomerController {

    private final CustomerService customerService;
    private final CouponService couponService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO dto) {
        try {
            CustomerDTO cliente = customerService.login(dto.getEmail(), dto.getPassword());
            return ResponseEntity.ok(cliente);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PostMapping
    public ResponseEntity<?> cadastrar(@Valid @RequestBody CustomerCreateDTO dto) {
        try {
            CustomerDTO salvo = customerService.cadastrar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @GetMapping
    public ResponseEntity<?> listarTodos(@RequestParam(required = false) String nome,
                                         @RequestParam(required = false) String email,
                                         @RequestParam(required = false) String cpf) {
        try {
            List<CustomerDTO> customers = customerService.listarTodos();
            if (nome != null && !nome.isBlank()) {
                String filtro = nome.toLowerCase();
                customers = customers.stream()
                        .filter(c -> c.getName() != null && c.getName().toLowerCase().contains(filtro))
                        .collect(Collectors.toList());
            }
            if (email != null && !email.isBlank()) {
                String filtro = email.toLowerCase();
                customers = customers.stream()
                        .filter(c -> c.getEmail() != null && c.getEmail().toLowerCase().contains(filtro))
                        .collect(Collectors.toList());
            }
            if (cpf != null && !cpf.isBlank()) {
                customers = customers.stream()
                        .filter(c -> c.getCpf() != null && c.getCpf().contains(cpf))
                        .collect(Collectors.toList());
            }
            return ResponseEntity.ok(customers);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        try {
            CustomerDTO customer = customerService.buscarPorId(id);
            return ResponseEntity.ok(customer);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody CustomerDTO dto) {
        try {
            CustomerDTO updated = customerService.atualizar(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PatchMapping("/{id}/profile-media")
    public ResponseEntity<?> atualizarMidiaPerfil(@PathVariable Long id,
                                                  @RequestBody CustomerProfileMediaDTO dto) {
        try {
            CustomerDTO updated = customerService.atualizarMidiaPerfil(id, dto);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PutMapping("/{id}/senha")
    public ResponseEntity<?> updatePassword(@PathVariable Long id, @RequestBody String newPassword) {
        try {
            customerService.updatePassword(id, newPassword);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> inativar(@PathVariable Long id) {
        try {
            customerService.inativar(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                Map.of("erro", e.getMessage())
            );
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> alterarStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        try {
            if (payload == null || !payload.containsKey("status")) {
                throw new RuntimeException("Status é obrigatório");
            }
            String status = payload.get("status").trim();
            if ("ATIVO".equalsIgnoreCase(status)) {
                customerService.ativar(id);
            } else if ("INATIVO".equalsIgnoreCase(status)) {
                customerService.inativar(id);
            } else {
                throw new RuntimeException("Status inválido");
            }
            return ResponseEntity.ok(customerService.buscarPorId(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}/coupons")
    public ResponseEntity<?> listarCuponsCliente(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(couponService.listCustomerCoupons(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping("/{id}/enderecos")
    public ResponseEntity<?> adicionarEndereco(@PathVariable Long id, @Valid @RequestBody Address address) {
        try {
            Address salvo = customerService.adicionarEndereco(id, address);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}/enderecos")
    public ResponseEntity<?> listarEnderecos(@PathVariable Long id) {
        try {
            List<Address> enderecos = customerService.listarEnderecos(id);
            return ResponseEntity.ok(enderecos);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @PutMapping("/{id}/enderecos/{enderecoId}")
    public ResponseEntity<?> atualizarEndereco(@PathVariable Long id,
                                               @PathVariable Long enderecoId,
                                               @Valid @RequestBody Address address) {
        try {
            Address atualizado = customerService.atualizarEndereco(id, enderecoId, address);
            return ResponseEntity.ok(atualizado);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping("/{id}/cartoes")
    public ResponseEntity<?> adicionarCartao(@PathVariable Long id, @Valid @RequestBody Card card) {
        try {
            Card salvo = customerService.adicionarCartao(id, card);
            return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}/cartoes")
    public ResponseEntity<?> listarCartoes(@PathVariable Long id) {
        try {
            List<Card> cartoes = customerService.listarCartoes(id);
            return ResponseEntity.ok(cartoes);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @PutMapping("/{id}/cartoes/{cartaoId}")
    public ResponseEntity<?> atualizarCartao(@PathVariable Long id,
                                             @PathVariable Long cartaoId,
                                             @Valid @RequestBody Card card) {
        try {
            Card atualizado = customerService.atualizarCartao(id, cartaoId, card);
            return ResponseEntity.ok(atualizado);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/enderecos/{enderecoId}")
    public ResponseEntity<?> deletarEndereco(@PathVariable Long id, @PathVariable Long enderecoId) {
        try {
            customerService.deletarEndereco(id, enderecoId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/cartoes/{cartaoId}")
    public ResponseEntity<?> deletarCartao(@PathVariable Long id, @PathVariable Long cartaoId) {
        try {
            customerService.deletarCartao(id, cartaoId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}/transacoes")
    public ResponseEntity<?> listarTransacoes(@PathVariable Long id) {
        try {
            List<Transaction> transacoes = customerService.listarTransacoes(id);
            return ResponseEntity.ok(transacoes);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @PostMapping("/admin/bloquear-cpf")
    public ResponseEntity<?> bloquearCpf(@RequestParam String cpf, @RequestParam String reason) {
        try {
            customerService.bloquearCpf(cpf, reason);
            return ResponseEntity.ok(Map.of("mensagem", "CPF bloqueado com sucesso"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("erro", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @DeleteMapping("/admin/desbloquear-cpf")
    public ResponseEntity<?> desbloquearCpf(@RequestParam String cpf) {
        try {
            customerService.desbloquearCpf(cpf);
            return ResponseEntity.ok(Map.of("mensagem", "CPF desbloqueado com sucesso"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("erro", e.getMessage()));
        }
    }
}