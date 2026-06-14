package com.webshelf.service;

import com.webshelf.dto.CustomerCreateDTO;
import com.webshelf.dto.CustomerDTO;
import com.webshelf.entity.BlockedCpf;
import com.webshelf.entity.Customer;
import com.webshelf.repository.BlockedCpfRepository;
import com.webshelf.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private BlockedCpfRepository blockedCpfRepository;

    @InjectMocks
    private CustomerService customerService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @SuppressWarnings("null")
    @Test
    void testCadastrarClienteValido() {
        CustomerCreateDTO dto = new CustomerCreateDTO();
        dto.setName("João Silva");
        dto.setEmail("joao@example.com");
        dto.setCpf("52998224725");
        dto.setPassword("Senha123!");
        dto.setPhoneType("CELULAR");
        dto.setPhoneDdd("11");
        dto.setPhoneNumber("999999999");

        Customer customer = new Customer();
        customer.setId(1L);
        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setCpf(dto.getCpf());

        when(customerRepository.existsByEmail(dto.getEmail())).thenReturn(false);
        when(customerRepository.existsByCpf(dto.getCpf())).thenReturn(false);
        when(customerRepository.save(any(Customer.class))).thenReturn(customer);

        CustomerDTO result = customerService.cadastrar(dto);

        assertNotNull(result);
        assertEquals("João Silva", result.getName());
        verify(customerRepository).save(any(Customer.class));
    }

    @Test
    void testCadastrarClienteCpfInvalido() {
        CustomerCreateDTO dto = new CustomerCreateDTO();
        dto.setCpf("12345678901");

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            customerService.cadastrar(dto);
        });

        assertEquals("CPF inválido", exception.getMessage());
    }

    @SuppressWarnings("null")
    @Test
    void testBloquearCpf() {
        String cpf = "52998224725";
        String reason = "Fraude";

        when(blockedCpfRepository.existsByCpf(cpf)).thenReturn(false);

        customerService.bloquearCpf(cpf, reason);

        verify(blockedCpfRepository).save(any(BlockedCpf.class));
    }

    @Test
    void testIsCpfBloqueado() {
        String cpf = "52998224725";

        when(blockedCpfRepository.existsByCpf(cpf)).thenReturn(true);

        boolean result = customerService.isCpfBloqueado(cpf);

        assertTrue(result);
    }
}