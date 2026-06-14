package com.webshelf.config;

import com.webshelf.entity.Address;
import com.webshelf.entity.Coupon;
import com.webshelf.entity.Book;
import com.webshelf.entity.Customer;
import com.webshelf.repository.AddressRepository;
import com.webshelf.repository.CouponRepository;
import com.webshelf.repository.BookRepository;
import com.webshelf.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final CouponRepository couponRepository;
    private final BookRepository bookRepository;
    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;

    @Override
    public void run(ApplicationArguments args) {
        seedTestCustomer();
        seedBookFull("Amazing Spider-Man #47", "Zeb Wells", "9780000000047", "Marvel Comics", new BigDecimal("42.90"), new BigDecimal("52.00"), "hot", "Super-herói", 32, 2025, "images/covers/01-amazing-spider-man.jpg", "Spider-Man enfrenta o retorno de um de seus maiores vilões em um arco épico que redefine o herói. Arte deslumbrante e roteiro eletrizante!", 15, 5);
        seedBookFull("Batman: The Long Halloween", "Jeph Loeb", "9780000002044", "DC Comics", new BigDecimal("89.90"), null, "hot", "Crime/Noir", 384, 1997, "images/covers/02-batman-long-halloween.jpg", "A obra-prima que inspirou o filme. Batman caça um assassino misterioso enquanto o crime organizado domina Gotham. Clássico indispensável.", 8, 5);
        seedBookFull("One Piece Vol. 105", "Eiichiro Oda", "9780000003105", "Mangá Shonen", new BigDecimal("34.90"), null, "new", "Aventura", 200, 2024, "images/covers/03-one-piece-105.jpg", "A saga de Luffy continua com novas aventuras na ilha de Egghead. Revelações surpreendentes sobre o governo mundial e o Void Century.", 22, 5);
        seedBookFull("Demon Slayer Vol. 23", "Koyoharu Gotouge", "9780000004023", "Mangá Shonen", new BigDecimal("29.90"), new BigDecimal("35.00"), "sale", "Ação", 192, 2023, "images/covers/04-demon-slayer-23.jpg", "O volume final da saga épica. Tanjiro e seus companheiros chegam ao confronto definitivo contra Muzan Kibutsuji em batalha inesquecível.", 5, 5);
        seedBookFull("Vagabond Vol. 37", "Takehiko Inoue", "9780000005037", "Seinen", new BigDecimal("54.90"), null, null, "Samurai/Drama", 216, 2023, "images/covers/05-vagabond-37.jpg", "A jornada espiritual de Miyamoto Musashi continua. Arte de nível museístico e uma narrativa que transcende o gênero de samurai.", 4, 5);
        seedBookFull("Saga Vol. 11", "Brian K. Vaughan", "9780000006011", "Independente", new BigDecimal("67.90"), null, "new", "Ficção Científica", 160, 2025, "images/covers/06-saga-11.jpg", "O épico espacial mais aclamado do século XXI retorna. Alana e Marko enfrentam ameaças cósmicas enquanto protegem sua família.", 9, 5);
        seedBookFull("Chainsaw Man Vol. 15", "Tatsuki Fujimoto", "9780000007150", "Mangá Shonen", new BigDecimal("31.90"), null, "new", "Ação/Horror", 192, 2025, "images/covers/07-chainsaw-man-15.jpg", "A segunda parte continua com Denji enfrentando novos demônios e conspirações. Fujimoto reinventa o gênero a cada capítulo.", 18, 5);
        seedBookFull("Sandman: Prelúdios", "Neil Gaiman", "9780000008001", "DC Comics", new BigDecimal("74.90"), new BigDecimal("89.90"), "sale", "Fantasia", 240, 2022, "images/covers/08-sandman-preludios.jpg", "O início da saga que redefiniu os quadrinhos. Morpheus, o Senhor dos Sonhos, é capturado por um ocultista e passa décadas preso.", 6, 5);
        seedBookFull("X-Men: God Loves, Man Kills", "Chris Claremont", "9780000009012", "Marvel Comics", new BigDecimal("48.90"), null, null, "Drama/Super-herói", 96, 2023, "images/covers/09-xmen-god-loves.jpg", "Um dos melhores roteiros de X-Men. Uma história poderosa sobre preconceito, religião e o que significa ser diferente em um mundo hostil.", 11, 5);
        seedBookFull("Neon Genesis Evangelion Vol. 1", "Yoshiyuki Sadamoto", "9780000010001", "Seinen", new BigDecimal("39.90"), null, "hot", "Mecha/Psicológico", 240, 2023, "images/covers/10-neon-genesis-evangelion.jpg", "A adaptação mangá do anime lendário. Shinji Ikari pilota um Evangelion para salvar a humanidade dos misteriosos Anjos.", 14, 5);
        seedBookFull("Berserk Vol. 41", "Kentaro Miura", "9780000011041", "Seinen", new BigDecimal("58.90"), null, "hot", "Dark Fantasy", 200, 2024, "images/covers/11-berserk-41.jpg", "A obra-prima de Miura. Guts continua sua jornada sombria em um mundo de fantasia brutal. Arte sem igual na história dos mangás.", 7, 5);
        seedBookFull("Naruto Vol. 72 (Final)", "Masashi Kishimoto", "9780000012072", "Mangá Shonen", new BigDecimal("32.90"), null, null, "Aventura/Ninja", 192, 2022, "images/covers/12-naruto-72.jpg", "O volume final da saga que definiu uma geração. O confronto derradeiro entre Naruto e Sasuke e o futuro da aldeia da folha.", 20, 5);
        seedBookFull("Watchmen", "Alan Moore", "9780000013000", "DC Comics", new BigDecimal("79.90"), null, "hot", "Superhero/Noir", 416, 2023, "images/covers/13-watchmen.jpg", "A graphic novel que mudou os quadrinhos para sempre. Em um mundo alternativo, ex-heróis investigam o assassinato de um colega.", 9, 5);
        seedBookFull("Attack on Titan Vol. 34 (Final)", "Hajime Isayama", "9780000014034", "Mangá Shonen", new BigDecimal("37.90"), null, "new", "Ação/Drama", 192, 2024, "images/covers/14-attack-on-titan-34.jpg", "O capítulo final da saga épica que chocou o mundo. O destino da humanidade se decide no confronto final com Eren Jaeger.", 16, 5);
        seedBookFull("Jujutsu Kaisen Vol. 26", "Gege Akutami", "9780000015026", "Mangá Shonen", new BigDecimal("33.90"), null, "new", "Sobrenatural", 200, 2025, "images/covers/15-jujutsu-kaisen-26.jpg", "A batalha pelo destino da humanidade continua. Itadori e seus aliados enfrentam os maiores desafios em um arco épico e brutal.", 24, 5);
        seedBookFull("Persépolis", "Marjane Satrapi", "9780000016001", "Clássicos", new BigDecimal("52.90"), new BigDecimal("62.00"), "sale", "Autobiográfico", 368, 2022, "images/covers/16-persepolis.jpg", "A autobiografia em quadrinhos mais importante da última década. A infância e adolescência de Marjane durante a Revolução Iraniana.", 8, 5);
        seedBookFull("Akira Vol. 1", "Katsuhiro Otomo", "9780000017011", "Seinen", new BigDecimal("69.90"), null, "hot", "Cyberpunk", 360, 2023, "images/covers/17-akira-1.jpg", "O cyberpunk japonês que influenciou gerações. Neo-Tóquio, 2030: Kaneda e Tetsuo são amigos desde crianças, mas o destino os separa.", 5, 5);
        seedBookFull("Black Panther #1", "Ta-Nehisi Coates", "9780000018011", "Marvel Comics", new BigDecimal("38.90"), null, "new", "Super-herói", 32, 2025, "images/covers/18-black-panther-1.jpg", "T'Challa enfrenta uma revolução em Wakanda. Uma exploração profunda de liderança, poder e identidade pelo premiado escritor.", 13, 5);
        seedBookFull("Sailor Moon Vol. 1", "Naoko Takeuchi", "9780000019011", "Mangá Shojo", new BigDecimal("36.90"), null, null, "Magical Girl", 240, 2023, "images/covers/19-sailor-moon-1.jpg", "O clássico shojo que encantou gerações. Usagi Tsukino descobre ser a guerreira Sailor Moon e sua missão de proteger a Terra.", 18, 5);
        seedBookFull("Sailor Moon Vol. 2", "Naoko Takeuchi", "9780000019012", "Mangá Shojo", new BigDecimal("36.90"), null, null, "Magical Girl", 240, 2023, "images/covers/19-sailor-moon-2.jpg", "A saga continua com novas ameaças surgindo no horizonte. Sailor Moon e suas companheiras enfrentam inimigos cada vez mais poderosos.", 15, 5);
        seedBookFull("Y: The Last Man Vol. 1", "Brian K. Vaughan", "9780000020001", "Independente", new BigDecimal("62.90"), null, null, "Pós-apocalíptico", 128, 2023, "images/covers/20-y-the-last-man.jpg", "Um vírus misterioso elimina todos os mamíferos machos do planeta em um dia. Exceto Yorick Brown e seu macaco. Uma obra-prima.", 7, 5);
        seedBookFull("Frankenstein", "Mary Shelley / adaptação", "9780000021001", "Clássicos", new BigDecimal("44.90"), null, null, "Horror Gótico", 192, 2024, "images/covers/21-frankenstein.jpg", "A adaptação em graphic novel do clássico de Mary Shelley. O doutor Frankenstein e sua criatura em uma história visceral e humana.", 10, 5);
        seedBookFull("Superman: All-Star", "Grant Morrison", "9780000022001", "DC Comics", new BigDecimal("56.90"), new BigDecimal("68.00"), "sale", "Super-herói", 224, 2023, "images/covers/22-superman-allstar.jpg", "Superman descobre que tem apenas 24 horas de vida e decide realizar 12 tarefas impossíveis. Uma ode ao Homem de Aço.", 6, 5);
        seedBookFull("Maus", "Art Spiegelman", "9780000023001", "Clássicos", new BigDecimal("68.90"), null, "hot", "Memória/Drama", 296, 2023, "images/covers/23-maus.jpg", "O Pulitzer dos quadrinhos. A história do Holocausto narrada por Art Spiegelman através do relato de seu pai, um sobrevivente.", 9, 5);
        seedBookFull("Parasite Eve (Mangá)", "Hideaki Sena", "9780000024001", "Horror", new BigDecimal("47.90"), null, "new", "Sci-Fi Horror", 264, 2025, "images/covers/24-parasite-eve.jpg", "A adaptação mangá do horror biológico cult. Uma organista morre em acidente, mas suas células mitocôndrias ganham consciência própria.", 11, 5);

        patchCovers();

        seedCoupon("PROMO10",  new BigDecimal("10"), "PERCENTAGE", 1,  new BigDecimal("50.00"),  "PROMOTIONAL", "10% de desconto (mín. R$50)");
        seedCoupon("PROMO20",  new BigDecimal("20"), "PERCENTAGE", 1,  new BigDecimal("100.00"), "PROMOTIONAL", "20% de desconto (mín. R$100)");
        seedCoupon("SUPER30",  new BigDecimal("30"), "PERCENTAGE", 1,  new BigDecimal("150.00"), "PROMOTIONAL", "30% de desconto (mín. R$150)");
        seedCoupon("FIXO15",   new BigDecimal("15"), "FIXED",      3,  new BigDecimal("60.00"),  "PROMOTIONAL", "R$15 de desconto (mín. R$60)");
        seedCoupon("FIXO30",   new BigDecimal("30"), "FIXED",      2,  new BigDecimal("120.00"), "PROMOTIONAL", "R$30 de desconto (mín. R$120)");
        seedCoupon("TROCA20",  new BigDecimal("20"), "FIXED",      5,  new BigDecimal("0.00"),   "EXCHANGE", "Cupom de troca - R$20");
        seedCoupon("TROCA50",  new BigDecimal("50"), "FIXED",      5,  new BigDecimal("0.00"),   "EXCHANGE", "Cupom de troca - R$50");
        seedCoupon("TROCA100", new BigDecimal("100"), "FIXED",     5,  new BigDecimal("0.00"),   "EXCHANGE", "Cupom de troca - R$100");
        seedCoupon("WELCOME",  new BigDecimal("15"), "PERCENTAGE", 1,  new BigDecimal("0.00"),   "PROMOTIONAL", "Boas-vindas: 15% de desconto");
    }

    private void seedTestCustomer() {
        String email = "teste@gmail.com";
        if (customerRepository.existsByEmail(email)) return;

        Customer c = new Customer();
        c.setName("Usuario Teste");
        c.setEmail(email);
        c.setCpf("52998224725");
        c.setPhoneType("CELULAR");
        c.setPhoneDdd("11");
        c.setPhoneNumber("999999999");
        c.setPassword(new BCryptPasswordEncoder().encode("Teste@123"));
        c.setRank("BRONZE");
        c.setRankingDiscount(0);
        c.setBalance(BigDecimal.ZERO);
        c.setActive(true);
        c.setBlocked(false);
        customerRepository.save(c);
        c.setUniqueCode("CUST" + String.format("%04d", c.getId()));
        customerRepository.save(c);

        seedTestAddress(c);
        System.out.println("[DataInitializer] Usuário de teste criado: " + email);
    }

    private void seedTestAddress(Customer customer) {
        boolean alreadyExists = addressRepository.findByCustomerId(customer.getId()).stream()
            .anyMatch(a -> "Avenida Paulista".equals(a.getStreet()) && "Sao Paulo".equals(a.getCity()));
        if (alreadyExists) return;

        Address addr = new Address();
        addr.setCustomer(customer);
        addr.setStreet("Avenida Paulista");
        addr.setNumber("1000");
        addr.setComplement("Endereco de Teste");
        addr.setNeighborhood("Bela Vista");
        addr.setCity("Sao Paulo");
        addr.setState("SP");
        addr.setZipCode("01310100");
        addressRepository.save(addr);
        System.out.println("[DataInitializer] Endereço de teste criado para: " + customer.getEmail());
    }

    /** Atualiza coverUrl de livros que estão no banco sem capa, por prefixo de título */
    private void patchCovers() {
        java.util.Map<String, String> covers = new java.util.LinkedHashMap<>();
        covers.put("Dom Casmurro",                "https://covers.openlibrary.org/b/id/8476361-L.jpg");
        covers.put("Clean Code",                  "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg");
        covers.put("O Hobbit",                    "https://covers.openlibrary.org/b/id/8739161-L.jpg");
        covers.put("Harry Potter e a Pedra",      "https://covers.openlibrary.org/b/id/10110415-L.jpg");
        covers.put("Harry Potter e a Câmara",     "https://covers.openlibrary.org/b/id/8228135-L.jpg");
        covers.put("Harry Potter e o Prisioneiro","https://covers.openlibrary.org/b/id/8234423-L.jpg");
        covers.put("1984",                        "https://covers.openlibrary.org/b/id/9257638-L.jpg");
        covers.put("Spider-Man: De Volta",        "https://covers.openlibrary.org/b/id/8231023-L.jpg");
        covers.put("Batman: O Cavaleiro",         "https://covers.openlibrary.org/b/id/7222246-L.jpg");
        covers.put("Naruto Vol. 1",               "https://covers.openlibrary.org/b/isbn/9781569319000-L.jpg");
        covers.put("Berserk Vol. 1",              "https://covers.openlibrary.org/b/isbn/9781593070205-L.jpg");
        covers.put("Tokyo Ghost Vol. 1",          "https://covers.openlibrary.org/b/isbn/9781632154927-L.jpg");
        covers.put("O Senhor dos Anéis",          "https://covers.openlibrary.org/b/id/9255566-L.jpg");
        covers.put("Superman: Red Son",           "https://covers.openlibrary.org/b/id/8474036-L.jpg");
        covers.put("One Piece Vol. 1",            "https://covers.openlibrary.org/b/isbn/9781569319017-L.jpg");
        covers.put("Monster Vol. 1",              "https://covers.openlibrary.org/b/isbn/9781421505602-L.jpg");
        covers.put("A Guerra dos Tronos",         "https://covers.openlibrary.org/b/id/9257186-L.jpg");
        covers.put("Sailor Moon Vol. 2",          "https://covers.openlibrary.org/b/isbn/9781612620251-L.jpg");
        covers.put("Fruits Basket",               "https://covers.openlibrary.org/b/isbn/9781598160345-L.jpg");

        bookRepository.findAll().forEach(book -> {
            if (book.getCoverUrl() != null && !book.getCoverUrl().isBlank()) return;
            covers.entrySet().stream()
                .filter(e -> book.getTitle() != null && book.getTitle().startsWith(e.getKey()))
                .findFirst()
                .ifPresent(e -> {
                    book.setCoverUrl(e.getValue());
                    bookRepository.save(book);
                    System.out.println("[DataInitializer] Capa atualizada: " + book.getTitle());
                });
        });
    }

    private void seedBookFull(String title, String author, String isbn, String category, BigDecimal price,
                              BigDecimal originalPrice, String badge, String genre, Integer pages,
                              Integer publicationYear, String coverUrl, String synopsis, int stock, int minStockLevel) {
        if (bookRepository.findAll().stream().anyMatch(book -> isbn.equals(book.getIsbn()))) {
            return;
        }

        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setIsbn(isbn);
        book.setCategory(category);
        book.setPrice(price);
        book.setOriginalPrice(originalPrice);
        book.setBadge(badge);
        book.setGenre(genre);
        book.setPages(pages);
        book.setPublicationYear(publicationYear);
        book.setCoverUrl(coverUrl);
        book.setSynopsis(synopsis);
        book.setStock(stock);
        book.setMinStockLevel(minStockLevel);
        bookRepository.save(book);
        System.out.println("[DataInitializer] Livro criado: " + title + " - " + author + " (" + category + ")");
    }

    private void seedCoupon(String code, BigDecimal discount, String type,
                            int maxUses, BigDecimal minOrder, String couponType, String description) {
        if (couponRepository.findByCode(code) != null) return; // já existe

        Coupon c = new Coupon();
        c.setCode(code);
        c.setDiscount(discount);
        c.setDiscountType(type);
        c.setCouponType(couponType);
        c.setMaxUsesPerCustomer(maxUses);
        c.setMinOrderValue(minOrder);
        c.setValidFrom(LocalDateTime.now().minusDays(1));
        c.setValidTo(LocalDateTime.now().plusYears(2));
        couponRepository.save(c);
        System.out.println("[DataInitializer] Cupom criado: " + code + " — " + description);
    }
}
