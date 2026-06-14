package com.webshelf.service;

import com.webshelf.dto.CustomerCreateDTO;
import com.webshelf.dto.CustomerDTO;
import com.webshelf.dto.CustomerProfileMediaDTO;
import com.webshelf.entity.*;
import com.webshelf.repository.*;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final BlockedCpfRepository blockedCpfRepository;
    private final ModelMapper modelMapper = new ModelMapper();
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    private CustomerDTO toCustomerDTO(Customer customer) {
        CustomerDTO dto = modelMapper.map(customer, CustomerDTO.class);
        dto.setPassword(null);
        return dto;
    }

    @SuppressWarnings("null")
    public CustomerDTO cadastrar(CustomerCreateDTO dto) {
        Customer customer = modelMapper.map(dto, Customer.class);
        if (customer.getEmail() != null) {
            customer.setEmail(customer.getEmail().toLowerCase().trim());
        }
        if (!validarCPF(customer.getCpf()))
            throw new RuntimeException("CPF inválido");
        // Validar CPF bloqueado ANTES de qualquer coisa (RN0072)
        if (isCpfBloqueado(customer.getCpf())) {
            throw new RuntimeException("CPF bloqueado para compras");
        }
        if (!validarTelefone(customer.getPhoneDdd(), customer.getPhoneNumber())) {
            throw new RuntimeException("Telefone inválido");
        }
        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new RuntimeException("E-mail já cadastrado");
        }
        if (customerRepository.existsByCpf(customer.getCpf())) {
            throw new RuntimeException("CPF já cadastrado");
        }
        if (dto.getConfirmPassword() == null || !dto.getPassword().equals(dto.getConfirmPassword())) {
            throw new RuntimeException("Confirmação de senha inválida");
        }
        validarSenha(dto.getPassword());
        customer.setPassword(passwordEncoder.encode(dto.getPassword()));
        customer.setRank("BRONZE"); // default
        Customer saved = customerRepository.save(customer);
        saved.setUniqueCode("CUST" + String.format("%04d", saved.getId()));
        customerRepository.save(saved);
        return toCustomerDTO(saved);
    }

    public List<CustomerDTO> listarTodos() {
        return customerRepository.findAll().stream()
                .map(c -> modelMapper.map(c, CustomerDTO.class))
                .collect(Collectors.toList());
    }

    public CustomerDTO buscarPorId(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        return toCustomerDTO(customer);
    }

    private Customer buscarCustomerPorId(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public CustomerDTO atualizar(Long id, CustomerDTO dto) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        if (!validarCPF(dto.getCpf()))
            throw new RuntimeException("CPF inválido");
        if (!validarTelefone(dto.getPhoneDdd(), dto.getPhoneNumber())) {
            throw new RuntimeException("Telefone inválido");
        }
        Optional<Customer> byEmail = customerRepository.findByEmail(dto.getEmail());
        if (byEmail.isPresent() && !byEmail.get().getId().equals(existing.getId())) {
            throw new RuntimeException("E-mail já cadastrado");
        }
        if (customerRepository.existsByCpf(dto.getCpf()) && !existing.getCpf().equals(dto.getCpf())) {
            throw new RuntimeException("CPF já cadastrado");
        }
        existing.setName(dto.getName());
        existing.setEmail(dto.getEmail());
        existing.setCpf(dto.getCpf());
        existing.setPhoneType(dto.getPhoneType());
        existing.setPhoneDdd(dto.getPhoneDdd());
        existing.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            validarSenha(dto.getPassword());
            existing.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        existing.setActive(dto.isActive());
        existing.setBlocked(dto.isBlocked());
        return modelMapper.map(customerRepository.save(existing), CustomerDTO.class);
    }

    @Transactional
    public void inativar(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        customer.setActive(false);
        customerRepository.save(customer);
    }

    @Transactional
    public void ativar(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        customer.setActive(true);
        customerRepository.save(customer);
    }

    @Transactional
    public void updatePassword(Long id, String newPassword) {
        validarSenha(newPassword);
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        customer.setPassword(passwordEncoder.encode(newPassword));
        customerRepository.save(customer);
    }

    public List<CustomerDTO> buscarPorNome(String name) {
        return customerRepository.findByNameContainingIgnoreCase(name).stream()
                .map(c -> modelMapper.map(c, CustomerDTO.class))
                .collect(Collectors.toList());
    }

    public List<CustomerDTO> buscarPorEmail(String email) {
        return customerRepository.findByEmailContainingIgnoreCase(email).stream()
                .map(c -> modelMapper.map(c, CustomerDTO.class))
                .collect(Collectors.toList());
    }

    public List<CustomerDTO> buscarPorCpf(String cpf) {
        return customerRepository.findByCpf(cpf).stream()
                .map(c -> modelMapper.map(c, CustomerDTO.class))
                .collect(Collectors.toList());
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public Address adicionarEndereco(Long customerId, Address address) {
        Customer customer = buscarCustomerPorId(customerId);
        address.setCustomer(customer);
        return addressRepository.save(address);
    }

    public List<Address> listarEnderecos(Long customerId) {
        buscarPorId(customerId); // Verifica se cliente existe
        return addressRepository.findByCustomerId(customerId);
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public Address atualizarEndereco(Long customerId, Long enderecoId, Address payload) {
        buscarCustomerPorId(customerId);
        Address existente = addressRepository.findById(enderecoId)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado"));

        if (!existente.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Endereço não pertence ao cliente");
        }

        existente.setLabel(payload.getLabel());
        existente.setStreet(payload.getStreet());
        existente.setNumber(payload.getNumber());
        existente.setComplement(payload.getComplement());
        existente.setNeighborhood(payload.getNeighborhood());
        existente.setCity(payload.getCity());
        existente.setState(payload.getState());
        existente.setZipCode(payload.getZipCode());

        return addressRepository.save(existente);
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public Card adicionarCartao(Long customerId, Card card) {
        Customer customer = buscarCustomerPorId(customerId);

        if (card.getBrand() == null || card.getBrand().isBlank()) {
            throw new RuntimeException("Bandeira do cartão obrigatória");
        }

        if (card.getLastFourDigits() == null || !card.getLastFourDigits().matches("\\d{4}")) {
            throw new RuntimeException("Últimos 4 dígitos do cartão inválidos");
        }

        if (card.getCvv() == null || !card.getCvv().matches("\\d{3,4}")) {
            throw new RuntimeException("CVV inválido");
        }

        int requiredCvvLength = getExpectedCvvLength(card.getBrand());
        if (card.getCvv().length() != requiredCvvLength) {
            throw new RuntimeException("CVV incompatível com a bandeira do cartão");
        }

        // Verificar limite de 5 cartões
        List<Card> existingCards = cardRepository.findByCustomerId(customerId);
        if (existingCards.size() >= 5) {
            throw new RuntimeException("Limite de 5 cartões atingido");
        }

        // Se não há nenhum cartão, setar este como preferred automaticamente
        if (existingCards.isEmpty()) {
            card.setPreferred(true);
        } else if (card.isPreferred()) {
            // Se é preferred e já há cartões, desmarcar os outros
            for (Card c : existingCards) {
                c.setPreferred(false);
                cardRepository.save(c);
            }
        }

        card.setCustomer(customer);
        return cardRepository.save(card);
    }

    public List<Card> listarCartoes(Long customerId) {
        buscarPorId(customerId); // Verifica se cliente existe
        return cardRepository.findByCustomerId(customerId);
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public CustomerDTO atualizarMidiaPerfil(Long customerId, CustomerProfileMediaDTO dto) {
        Customer customer = buscarCustomerPorId(customerId);

        customer.setAvatarPhoto(dto != null ? dto.getAvatarPhoto() : null);
        customer.setProfileBannerPhoto(dto != null ? dto.getProfileBannerPhoto() : null);

        return toCustomerDTO(customerRepository.save(customer));
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public Card atualizarCartao(Long customerId, Long cartaoId, Card payload) {
        buscarCustomerPorId(customerId);

        Card existente = cardRepository.findById(cartaoId)
                .orElseThrow(() -> new RuntimeException("Cartão não encontrado"));

        if (existente.getCustomer() == null || !existente.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Cartão não pertence ao cliente");
        }

        if (payload.getBrand() == null || payload.getBrand().isBlank()) {
            throw new RuntimeException("Bandeira do cartão obrigatória");
        }

        if (payload.getLastFourDigits() == null || !payload.getLastFourDigits().matches("\\d{4}")) {
            throw new RuntimeException("Últimos 4 dígitos do cartão inválidos");
        }

        if (payload.getCvv() == null || !payload.getCvv().matches("\\d{3,4}")) {
            throw new RuntimeException("CVV inválido");
        }

        int requiredCvvLength = getExpectedCvvLength(payload.getBrand());
        if (payload.getCvv().length() != requiredCvvLength) {
            throw new RuntimeException("CVV incompatível com a bandeira do cartão");
        }

        if (payload.isPreferred()) {
            List<Card> cards = cardRepository.findByCustomerId(customerId);
            for (Card c : cards) {
                if (!c.getId().equals(cartaoId) && c.isPreferred()) {
                    c.setPreferred(false);
                    cardRepository.save(c);
                }
            }
        }

        existente.setHolderName(payload.getHolderName());
        existente.setLastFourDigits(payload.getLastFourDigits());
        existente.setBrand(payload.getBrand());
        existente.setExpiryDate(payload.getExpiryDate());
        existente.setCvv(payload.getCvv());
        existente.setPreferred(payload.isPreferred());

        return cardRepository.save(existente);
    }

    public CustomerDTO login(String email, String password) {
        Customer customer = customerRepository.findByEmail(email != null ? email.toLowerCase().trim() : null)
                .orElseThrow(() -> new RuntimeException("E-mail não encontrado"));
        if (!customer.isActive())
            throw new RuntimeException("Conta inativa");
        if (customer.isBlocked())
            throw new RuntimeException("CPF bloqueado para compras");
        if (!passwordEncoder.matches(password, customer.getPassword()))
            throw new RuntimeException("Senha incorreta");
        return toCustomerDTO(customer);
    }

    @Transactional
    public void deletarEndereco(Long customerId, Long enderecoId) {
        Address address = addressRepository.findById(enderecoId)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado"));
        if (!address.getCustomer().getId().equals(customerId))
            throw new RuntimeException("Endereço não pertence ao cliente");
        addressRepository.deleteById(enderecoId);
    }

    @Transactional
    public void deletarCartao(Long customerId, Long cartaoId) {
        Card card = cardRepository.findById(cartaoId)
                .orElseThrow(() -> new RuntimeException("Cartão não encontrado"));
        if (!card.getCustomer().getId().equals(customerId))
            throw new RuntimeException("Cartão não pertence ao cliente");
        cardRepository.deleteById(cartaoId);
    }

    public List<Transaction> listarTransacoes(Long customerId) {
        buscarPorId(customerId); // Verifica se cliente existe
        return transactionRepository.findByCustomerId(customerId);
    }

    private void validarSenha(String senha) {
        List<String> erros = new ArrayList<>();

        if (senha.length() < 8)
            erros.add("pelo menos 8 caracteres");

        if (!senha.chars().anyMatch(Character::isUpperCase))
            erros.add("pelo menos uma letra maiúscula");

        if (!senha.chars().anyMatch(Character::isLowerCase))
            erros.add("pelo menos uma letra minúscula");

        if (!senha.chars().anyMatch(c -> !Character.isLetterOrDigit(c)))
            erros.add("pelo menos um caractere especial (ex: @, #, $, !)");

        if (!erros.isEmpty()) {
            throw new RuntimeException("Senha inválida. Falta: " + String.join(", ", erros));
        }
    }

    private boolean validarCPF(String cpf) {
        cpf = cpf.replaceAll("[^0-9]", "");
        
        if (cpf.length() != 11) return false;
        if (cpf.matches("(\\d)\\1{10}")) return false;
        
        int soma = 0;
        for (int i = 0; i < 9; i++)
            soma += (cpf.charAt(i) - '0') * (10 - i);
        int primeiroDigito = 11 - (soma % 11);
        if (primeiroDigito >= 10) primeiroDigito = 0;
        if (primeiroDigito != (cpf.charAt(9) - '0')) return false;
        
        soma = 0;
        for (int i = 0; i < 10; i++)
            soma += (cpf.charAt(i) - '0') * (11 - i);
        int segundoDigito = 11 - (soma % 11);
        if (segundoDigito >= 10) segundoDigito = 0;
        if (segundoDigito != (cpf.charAt(10) - '0')) return false;
        
        return true;
    }

    private boolean validarTelefone(String ddd, String number) {
        String cleanDdd = ddd == null ? "" : ddd.replaceAll("[^0-9]", "");
        String cleanNumber = number == null ? "" : number.replaceAll("[^0-9]", "");

        if (cleanDdd.length() != 2) {
            return false;
        }

        if (cleanNumber.length() == 9) {
            return cleanNumber.startsWith("9");
        }

        return cleanNumber.length() == 8;
    }

    private int getExpectedCvvLength(String brand) {
        if (brand == null) {
            return 3;
        }
        String normalized = brand.trim().toLowerCase();
        return ("amex".equals(normalized) || "american express".equals(normalized)) ? 4 : 3;
    }

    @Transactional(rollbackFor = RuntimeException.class)
    public void bloquearCpf(String cpf, String reason) {
        if (blockedCpfRepository.existsByCpf(cpf)) {
            throw new RuntimeException("CPF já bloqueado");
        }
        BlockedCpf blocked = new BlockedCpf();
        blocked.setCpf(cpf);
        blocked.setReason(reason);
        blockedCpfRepository.save(blocked);
    }

    @Transactional
    public void desbloquearCpf(String cpf) {
        BlockedCpf blocked = blockedCpfRepository.findAll().stream()
                .filter(b -> b.getCpf().equals(cpf))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("CPF não está bloqueado"));
        blockedCpfRepository.delete(blocked);
    }

    public boolean isCpfBloqueado(String cpf) {
        return blockedCpfRepository.existsByCpf(cpf);
    }
}