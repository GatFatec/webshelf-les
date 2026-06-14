-- ============================================================
-- WEBSHELF — Script Completo do Banco de Dados
-- PostgreSQL 14+
--
-- COMO USAR:
--   1. Crie o banco:
--        createdb -U postgres webshelf_db
--   2. Execute este script:
--        psql -U postgres -d webshelf_db -f SCRIPT_BANCO_COMPLETO.sql
--   3. Inicie o backend (DataInitializer detecta dados existentes e não duplica)
--   4. (Opcional) Dados históricos de vendas:
--        psql -U postgres -d webshelf_db -f backend/seed_sales_history_v2.sql
-- ============================================================

-- ── 1. ESTRUTURA DAS TABELAS ──────────────────────────────────

CREATE TABLE IF NOT EXISTS public.address (
    id          BIGINT NOT NULL,
    city        CHARACTER VARYING(255),
    label       CHARACTER VARYING(255),
    neighborhood CHARACTER VARYING(255),
    number      CHARACTER VARYING(255),
    state       CHARACTER VARYING(255),
    street      CHARACTER VARYING(255),
    zip_code    CHARACTER VARYING(255),
    customer_id BIGINT,
    complement  CHARACTER VARYING(255)
);

CREATE SEQUENCE IF NOT EXISTS public.address_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.address_id_seq OWNED BY public.address.id;
ALTER TABLE ONLY public.address ALTER COLUMN id SET DEFAULT nextval('public.address_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.blocked_cpf (
    id         BIGINT NOT NULL,
    blocked_at TIMESTAMP(6) WITHOUT TIME ZONE,
    cpf        CHARACTER VARYING(255),
    reason     CHARACTER VARYING(255)
);

CREATE SEQUENCE IF NOT EXISTS public.blocked_cpf_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.blocked_cpf_id_seq OWNED BY public.blocked_cpf.id;
ALTER TABLE ONLY public.blocked_cpf ALTER COLUMN id SET DEFAULT nextval('public.blocked_cpf_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.book (
    id                BIGINT NOT NULL,
    author            CHARACTER VARYING(255),
    created_at        TIMESTAMP(6) WITHOUT TIME ZONE,
    isbn              CHARACTER VARYING(255),
    min_stock_level   INTEGER,
    price             NUMERIC(38,2),
    stock             INTEGER,
    title             CHARACTER VARYING(255),
    updated_at        TIMESTAMP(6) WITHOUT TIME ZONE,
    barcode           CHARACTER VARYING(255),
    category          CHARACTER VARYING(255),
    dimensions        CHARACTER VARYING(255),
    edition           CHARACTER VARYING(255),
    pages             INTEGER,
    pricing_group     CHARACTER VARYING(255),
    publication_year  INTEGER,
    publisher         CHARACTER VARYING(255),
    synopsis          CHARACTER VARYING(255),
    active            BOOLEAN DEFAULT true NOT NULL,
    badge             CHARACTER VARYING(255),
    cover_url         CHARACTER VARYING(255),
    genre             CHARACTER VARYING(255),
    original_price    NUMERIC(38,2)
);

CREATE SEQUENCE IF NOT EXISTS public.book_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.book_id_seq OWNED BY public.book.id;
ALTER TABLE ONLY public.book ALTER COLUMN id SET DEFAULT nextval('public.book_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.card (
    id               BIGINT NOT NULL,
    brand            CHARACTER VARYING(255),
    cvv              CHARACTER VARYING(255),
    expiry_date      CHARACTER VARYING(255),
    holder_name      CHARACTER VARYING(255),
    last_four_digits CHARACTER VARYING(255),
    preferred        BOOLEAN NOT NULL,
    customer_id      BIGINT
);

CREATE SEQUENCE IF NOT EXISTS public.card_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.card_id_seq OWNED BY public.card.id;
ALTER TABLE ONLY public.card ALTER COLUMN id SET DEFAULT nextval('public.card_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.cart (
    id          BIGINT NOT NULL,
    customer_id BIGINT
);

CREATE SEQUENCE IF NOT EXISTS public.cart_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.cart_id_seq OWNED BY public.cart.id;
ALTER TABLE ONLY public.cart ALTER COLUMN id SET DEFAULT nextval('public.cart_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.cart_item (
    id       BIGINT NOT NULL,
    price    NUMERIC(38,2),
    quantity INTEGER,
    book_id  BIGINT,
    cart_id  BIGINT
);

CREATE SEQUENCE IF NOT EXISTS public.cart_item_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.cart_item_id_seq OWNED BY public.cart_item.id;
ALTER TABLE ONLY public.cart_item ALTER COLUMN id SET DEFAULT nextval('public.cart_item_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.coupon (
    id                    BIGINT NOT NULL,
    code                  CHARACTER VARYING(255),
    coupon_type           CHARACTER VARYING(255),
    created_at            TIMESTAMP(6) WITHOUT TIME ZONE,
    discount              NUMERIC(38,2),
    discount_type         CHARACTER VARYING(255),
    max_uses_per_customer INTEGER,
    min_order_value       NUMERIC(38,2),
    valid_from            TIMESTAMP(6) WITHOUT TIME ZONE,
    valid_to              TIMESTAMP(6) WITHOUT TIME ZONE
);

CREATE SEQUENCE IF NOT EXISTS public.coupon_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.coupon_id_seq OWNED BY public.coupon.id;
ALTER TABLE ONLY public.coupon ALTER COLUMN id SET DEFAULT nextval('public.coupon_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.coupon_usage (
    id          BIGINT NOT NULL,
    usage_count INTEGER,
    coupon_id   BIGINT NOT NULL,
    customer_id BIGINT NOT NULL
);

CREATE SEQUENCE IF NOT EXISTS public.coupon_usage_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.coupon_usage_id_seq OWNED BY public.coupon_usage.id;
ALTER TABLE ONLY public.coupon_usage ALTER COLUMN id SET DEFAULT nextval('public.coupon_usage_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.customer (
    id                   BIGINT NOT NULL,
    active               BOOLEAN NOT NULL,
    balance              NUMERIC(38,2) NOT NULL,
    blocked              BOOLEAN NOT NULL,
    cpf                  CHARACTER VARYING(255),
    created_at           TIMESTAMP(6) WITHOUT TIME ZONE,
    created_by           CHARACTER VARYING(255),
    email                CHARACTER VARYING(255),
    name                 CHARACTER VARYING(255),
    password             CHARACTER VARYING(255),
    phone_ddd            CHARACTER VARYING(255),
    phone_number         CHARACTER VARYING(255),
    phone_type           CHARACTER VARYING(255),
    rank                 CHARACTER VARYING(255),
    unique_code          CHARACTER VARYING(255),
    updated_at           TIMESTAMP(6) WITHOUT TIME ZONE,
    updated_by           CHARACTER VARYING(255),
    ranking_discount     INTEGER,
    avatar_photo         TEXT,
    profile_banner_photo TEXT
);

CREATE SEQUENCE IF NOT EXISTS public.customer_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.customer_id_seq OWNED BY public.customer.id;
ALTER TABLE ONLY public.customer ALTER COLUMN id SET DEFAULT nextval('public.customer_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.order_item (
    id            BIGINT NOT NULL,
    price         NUMERIC(38,2),
    product_title CHARACTER VARYING(255),
    quantity      INTEGER,
    book_id       BIGINT,
    order_id      BIGINT
);

CREATE SEQUENCE IF NOT EXISTS public.order_item_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.order_item_id_seq OWNED BY public.order_item.id;
ALTER TABLE ONLY public.order_item ALTER COLUMN id SET DEFAULT nextval('public.order_item_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.orders (
    id                      BIGINT NOT NULL,
    card_brand              CHARACTER VARYING(255),
    coupon_code             CHARACTER VARYING(255),
    created_at              TIMESTAMP(6) WITHOUT TIME ZONE,
    delivered_at            TIMESTAMP(6) WITHOUT TIME ZONE,
    discount_amount         NUMERIC(38,2),
    first_card_amount       NUMERIC(38,2),
    payment_method          CHARACTER VARYING(255),
    return_allowed_until    TIMESTAMP(6) WITHOUT TIME ZONE,
    second_card_amount      NUMERIC(38,2),
    second_card_brand       CHARACTER VARYING(255),
    shipping_cost           NUMERIC(38,2),
    status                  CHARACTER VARYING(255),
    subtotal                NUMERIC(38,2),
    total                   NUMERIC(38,2),
    updated_at              TIMESTAMP(6) WITHOUT TIME ZONE,
    customer_id             BIGINT,
    delivery_address_id     BIGINT,
    estimated_delivery_date TIMESTAMP(6) WITHOUT TIME ZONE
);

CREATE SEQUENCE IF NOT EXISTS public.orders_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;
ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);

-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.transaction (
    id          BIGINT NOT NULL,
    amount      DOUBLE PRECISION,
    date        TIMESTAMP(6) WITHOUT TIME ZONE,
    description CHARACTER VARYING(255),
    customer_id BIGINT
);

CREATE SEQUENCE IF NOT EXISTS public.transaction_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.transaction_id_seq OWNED BY public.transaction.id;
ALTER TABLE ONLY public.transaction ALTER COLUMN id SET DEFAULT nextval('public.transaction_id_seq'::regclass);

-- ── 2. CHAVES PRIMÁRIAS ───────────────────────────────────────

ALTER TABLE ONLY public.address     ADD CONSTRAINT address_pkey     PRIMARY KEY (id);
ALTER TABLE ONLY public.blocked_cpf ADD CONSTRAINT blocked_cpf_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.book        ADD CONSTRAINT book_pkey        PRIMARY KEY (id);
ALTER TABLE ONLY public.card        ADD CONSTRAINT card_pkey        PRIMARY KEY (id);
ALTER TABLE ONLY public.cart        ADD CONSTRAINT cart_pkey        PRIMARY KEY (id);
ALTER TABLE ONLY public.cart_item   ADD CONSTRAINT cart_item_pkey   PRIMARY KEY (id);
ALTER TABLE ONLY public.coupon      ADD CONSTRAINT coupon_pkey      PRIMARY KEY (id);
ALTER TABLE ONLY public.coupon_usage ADD CONSTRAINT coupon_usage_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.customer    ADD CONSTRAINT customer_pkey    PRIMARY KEY (id);
ALTER TABLE ONLY public.order_item  ADD CONSTRAINT order_item_pkey  PRIMARY KEY (id);
ALTER TABLE ONLY public.orders      ADD CONSTRAINT orders_pkey      PRIMARY KEY (id);
ALTER TABLE ONLY public.transaction ADD CONSTRAINT transaction_pkey PRIMARY KEY (id);

-- ── 3. RESTRIÇÕES ÚNICAS ──────────────────────────────────────

ALTER TABLE ONLY public.cart        ADD CONSTRAINT cart_customer_unique   UNIQUE (customer_id);
ALTER TABLE ONLY public.blocked_cpf ADD CONSTRAINT blocked_cpf_unique     UNIQUE (cpf);
ALTER TABLE ONLY public.customer    ADD CONSTRAINT customer_unique_code    UNIQUE (unique_code);
ALTER TABLE ONLY public.customer    ADD CONSTRAINT customer_cpf_unique     UNIQUE (cpf);
ALTER TABLE ONLY public.customer    ADD CONSTRAINT customer_email_unique   UNIQUE (email);

-- ── 4. CHAVES ESTRANGEIRAS ────────────────────────────────────

ALTER TABLE ONLY public.cart_item    ADD CONSTRAINT fk_cart_item_cart     FOREIGN KEY (cart_id)             REFERENCES public.cart(id);
ALTER TABLE ONLY public.cart_item    ADD CONSTRAINT fk_cart_item_book     FOREIGN KEY (book_id)             REFERENCES public.book(id);
ALTER TABLE ONLY public.cart         ADD CONSTRAINT fk_cart_customer      FOREIGN KEY (customer_id)         REFERENCES public.customer(id);
ALTER TABLE ONLY public.card         ADD CONSTRAINT fk_card_customer      FOREIGN KEY (customer_id)         REFERENCES public.customer(id);
ALTER TABLE ONLY public.address      ADD CONSTRAINT fk_address_customer   FOREIGN KEY (customer_id)         REFERENCES public.customer(id);
ALTER TABLE ONLY public.orders       ADD CONSTRAINT fk_orders_customer    FOREIGN KEY (customer_id)         REFERENCES public.customer(id);
ALTER TABLE ONLY public.orders       ADD CONSTRAINT fk_orders_address     FOREIGN KEY (delivery_address_id) REFERENCES public.address(id);
ALTER TABLE ONLY public.order_item   ADD CONSTRAINT fk_order_item_book    FOREIGN KEY (book_id)             REFERENCES public.book(id);
ALTER TABLE ONLY public.order_item   ADD CONSTRAINT fk_order_item_order   FOREIGN KEY (order_id)            REFERENCES public.orders(id);
ALTER TABLE ONLY public.coupon_usage ADD CONSTRAINT fk_usage_coupon       FOREIGN KEY (coupon_id)           REFERENCES public.coupon(id);
ALTER TABLE ONLY public.coupon_usage ADD CONSTRAINT fk_usage_customer     FOREIGN KEY (customer_id)         REFERENCES public.customer(id);
ALTER TABLE ONLY public.transaction  ADD CONSTRAINT fk_transaction_customer FOREIGN KEY (customer_id)       REFERENCES public.customer(id);

-- ── 5. DADOS INICIAIS — CATÁLOGO DE LIVROS ────────────────────

INSERT INTO public.book VALUES (1,  'Machado de Assis',          NOW(), '9788535902778', 5,  39.90, 12, 'Dom Casmurro',                        NOW(), NULL, NULL,           NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/id/8476361-L.jpg',            NULL, NULL);
INSERT INTO public.book VALUES (2,  'Robert C. Martin',           NOW(), '9780132350884', 3, 129.90,  8, 'Clean Code',                          NOW(), NULL, NULL,           NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (3,  'J.R.R. Tolkien',             NOW(), '9780345339683', 5,  59.90, 15, 'O Hobbit',                            NOW(), NULL, NULL,           NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780261102217-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (4,  'J.K. Rowling',               NOW(), '9788532530783', 4,  49.90, 10, 'Harry Potter e a Pedra Filosofal',    NOW(), NULL, NULL,           NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780439708180-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (5,  'George Orwell',              NOW(), '9780451524935', 4,  44.90,  9, '1984',                                NOW(), NULL, NULL,           NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (6,  'Stan Lee',                   NOW(), '9788578277973', 5,  49.90, 10, 'Spider-Man: De Volta ao Lar',         NOW(), NULL, 'Marvel Comics',NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780785116004-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (7,  'Frank Miller',               NOW(), '9788576860016', 5,  79.90,  8, 'Batman: O Cavaleiro das Trevas',      NOW(), NULL, 'DC Comics',    NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781563893421-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (8,  'Masashi Kishimoto',          NOW(), '9788577827953', 5,  29.90, 25, 'Naruto Vol. 1',                       NOW(), NULL, 'Mangá Shonen', NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781569319000-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (10, 'Kentaro Miura',              NOW(), '9788576860914', 5,  69.90,  7, 'Berserk Vol. 1',                      NOW(), NULL, 'Seinen',       NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781593070205-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (11, 'Rick Remender',              NOW(), '9788576861331', 5,  49.90,  6, 'Tokyo Ghost Vol. 1',                  NOW(), NULL, 'Independente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781632154927-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (12, 'J.R.R. Tolkien',             NOW(), '9780261102354', 5,  89.90, 10, 'O Senhor dos Anéis: A Sociedade do Anel', NOW(), NULL, 'Clássicos', NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780618640157-L.jpg',   NULL, NULL);
INSERT INTO public.book VALUES (13, 'Mark Millar',                NOW(), '9781401220850', 5,  69.90,  6, 'Superman: Red Son',                   NOW(), NULL, 'DC Comics',    NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781401206895-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (14, 'Eiichiro Oda',               NOW(), '9788576863709', 5,  39.90, 20, 'One Piece Vol. 1',                    NOW(), NULL, 'Mangá Shonen', NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781569319017-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (15, 'Natsuki Takaya',             NOW(), '9788576861003', 5,  32.90, 14, 'Fruits Basket Vol. 1',                NOW(), NULL, 'Mangá Shojo',  NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781598160345-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (16, 'Naoki Urasawa',              NOW(), '9788576863167', 5,  64.90,  5, 'Monster Vol. 1',                      NOW(), NULL, 'Seinen',       NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9781421505602-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (17, 'George R. R. Martin',        NOW(), '9788575424141', 5,  89.90,  8, 'A Guerra dos Tronos',                 NOW(), NULL, 'Independente', NULL, NULL, NULL, NULL, NULL, NULL, NULL, true, NULL, 'https://covers.openlibrary.org/b/isbn/9780553103540-L.jpg',    NULL, NULL);
INSERT INTO public.book VALUES (18, 'Zeb Wells',                  NOW(), '9780000000047', 5,  42.90, 13, 'Amazing Spider-Man #47',              NOW(), NULL, 'Marvel Comics', NULL, NULL,  32, NULL, 2025, NULL, 'Spider-Man enfrenta o retorno de um de seus maiores vilões em um arco épico que redefine o herói.', true, 'hot', '/images/covers/01-amazing-spider-man.jpg', 'Super-herói', 52.00);
INSERT INTO public.book VALUES (19, 'Jeph Loeb',                  NOW(), '9780000002044', 5,  89.90,  8, 'Batman: The Long Halloween',          NOW(), NULL, 'DC Comics',    NULL, NULL, 384, NULL, 1997, NULL, 'A obra-prima que inspirou o filme. Batman caça um assassino misterioso enquanto o crime organizado domina Gotham.', true, 'hot', '/images/covers/02-batman-long-halloween.jpg', 'Crime/Noir', NULL);
INSERT INTO public.book VALUES (20, 'Eiichiro Oda',               NOW(), '9780000003105', 5,  34.90, 22, 'One Piece Vol. 105',                  NOW(), NULL, 'Mangá Shonen', NULL, NULL, 200, NULL, 2024, NULL, 'A saga de Luffy continua com novas aventuras na ilha de Egghead. Revelações surpreendentes sobre o governo mundial.', true, 'new', '/images/covers/03-one-piece-105.jpg', 'Aventura', NULL);
INSERT INTO public.book VALUES (21, 'Koyoharu Gotouge',           NOW(), '9780000004023', 5,  29.90,  5, 'Demon Slayer Vol. 23',                NOW(), NULL, 'Mangá Shonen', NULL, NULL, 192, NULL, 2023, NULL, 'O volume final da saga épica. Tanjiro e seus companheiros chegam ao confronto definitivo contra Muzan Kibutsuji.', true, 'sale', '/images/covers/04-demon-slayer-23.jpg', 'Ação', 35.00);
INSERT INTO public.book VALUES (22, 'Takehiko Inoue',             NOW(), '9780000005037', 5,  54.90,  4, 'Vagabond Vol. 37',                    NOW(), NULL, 'Seinen',       NULL, NULL, 216, NULL, 2023, NULL, 'A jornada espiritual de Miyamoto Musashi continua. Arte de nível museístico e uma narrativa que transcende o gênero.', true, NULL, '/images/covers/05-vagabond-37.jpg', 'Samurai/Drama', NULL);
INSERT INTO public.book VALUES (23, 'Brian K. Vaughan',           NOW(), '9780000006011', 5,  67.90,  9, 'Saga Vol. 11',                        NOW(), NULL, 'Independente', NULL, NULL, 160, NULL, 2025, NULL, 'O épico espacial mais aclamado do século XXI retorna. Alana e Marko enfrentam ameaças cósmicas.', true, 'new', '/images/covers/06-saga-11.jpg', 'Ficção Científica', NULL);
INSERT INTO public.book VALUES (24, 'Tatsuki Fujimoto',           NOW(), '9780000007150', 5,  31.90, 18, 'Chainsaw Man Vol. 15',                NOW(), NULL, 'Mangá Shonen', NULL, NULL, 192, NULL, 2025, NULL, 'A segunda parte continua com Denji enfrentando novos demônios e conspirações.', true, 'new', '/images/covers/07-chainsaw-man-15.jpg', 'Ação/Horror', NULL);
INSERT INTO public.book VALUES (25, 'Neil Gaiman',                NOW(), '9780000008001', 5,  74.90,  6, 'Sandman: Prelúdios',                  NOW(), NULL, 'DC Comics',    NULL, NULL, 240, NULL, 2022, NULL, 'O início da saga que redefiniu os quadrinhos. Morpheus, o Senhor dos Sonhos, é capturado por um ocultista.', true, 'sale', '/images/covers/08-sandman-preludios.jpg', 'Fantasia', 89.90);
INSERT INTO public.book VALUES (26, 'Chris Claremont',            NOW(), '9780000009012', 5,  48.90, 11, 'X-Men: God Loves, Man Kills',         NOW(), NULL, 'Marvel Comics', NULL, NULL,  96, NULL, 2023, NULL, 'Um dos melhores roteiros de X-Men. Uma história poderosa sobre preconceito e o que significa ser diferente.', true, NULL, '/images/covers/09-xmen-god-loves.jpg', 'Drama/Super-herói', NULL);
INSERT INTO public.book VALUES (27, 'Yoshiyuki Sadamoto',         NOW(), '9780000010001', 5,  39.90, 14, 'Neon Genesis Evangelion Vol. 1',      NOW(), NULL, 'Seinen',       NULL, NULL, 240, NULL, 2023, NULL, 'A adaptação mangá do anime lendário. Shinji Ikari pilota um Evangelion para salvar a humanidade.', true, 'hot', '/images/covers/10-neon-genesis-evangelion.jpg', 'Mecha/Psicológico', NULL);
INSERT INTO public.book VALUES (28, 'Kentaro Miura',              NOW(), '9780000011041', 5,  58.90,  7, 'Berserk Vol. 41',                     NOW(), NULL, 'Seinen',       NULL, NULL, 200, NULL, 2024, NULL, 'A obra-prima de Miura. Guts continua sua jornada sombria em um mundo de fantasia brutal.', true, 'hot', '/images/covers/11-berserk-41.jpg', 'Dark Fantasy', NULL);
INSERT INTO public.book VALUES (29, 'Masashi Kishimoto',          NOW(), '9780000012072', 5,  32.90, 20, 'Naruto Vol. 72 (Final)',               NOW(), NULL, 'Mangá Shonen', NULL, NULL, 192, NULL, 2022, NULL, 'O volume final da saga que definiu uma geração. O confronto derradeiro entre Naruto e Sasuke.', true, NULL, '/images/covers/12-naruto-72.jpg', 'Aventura/Ninja', NULL);
INSERT INTO public.book VALUES (30, 'Alan Moore',                 NOW(), '9780000013000', 5,  79.90,  9, 'Watchmen',                            NOW(), NULL, 'DC Comics',    NULL, NULL, 416, NULL, 2023, NULL, 'A graphic novel que mudou os quadrinhos para sempre. Em um mundo alternativo, ex-heróis investigam um assassinato.', true, 'hot', '/images/covers/13-watchmen.jpg', 'Superhero/Noir', NULL);
INSERT INTO public.book VALUES (31, 'Hajime Isayama',             NOW(), '9780000014034', 5,  37.90, 16, 'Attack on Titan Vol. 34 (Final)',     NOW(), NULL, 'Mangá Shonen', NULL, NULL, 192, NULL, 2024, NULL, 'O capítulo final da saga épica. O destino da humanidade se decide no confronto final com Eren Jaeger.', true, 'new', '/images/covers/14-attack-on-titan-34.jpg', 'Ação/Drama', NULL);
INSERT INTO public.book VALUES (32, 'Gege Akutami',               NOW(), '9780000015026', 5,  33.90, 24, 'Jujutsu Kaisen Vol. 26',              NOW(), NULL, 'Mangá Shonen', NULL, NULL, 200, NULL, 2025, NULL, 'A batalha pelo destino da humanidade continua. Itadori e seus aliados enfrentam os maiores desafios.', true, 'new', '/images/covers/15-jujutsu-kaisen-26.jpg', 'Sobrenatural', NULL);
INSERT INTO public.book VALUES (33, 'Marjane Satrapi',            NOW(), '9780000016001', 5,  52.90,  8, 'Persépolis',                          NOW(), NULL, 'Clássicos',    NULL, NULL, 368, NULL, 2022, NULL, 'A autobiografia em quadrinhos mais importante da última década. A infância de Marjane durante a Revolução Iraniana.', true, 'sale', '/images/covers/16-persepolis.jpg', 'Autobiográfico', 62.00);
INSERT INTO public.book VALUES (34, 'Katsuhiro Otomo',            NOW(), '9780000017011', 5,  69.90,  5, 'Akira Vol. 1',                        NOW(), NULL, 'Seinen',       NULL, NULL, 360, NULL, 2023, NULL, 'O cyberpunk japonês que influenciou gerações. Neo-Tóquio, 2030: Kaneda e Tetsuo são separados pelo destino.', true, 'hot', '/images/covers/17-akira-1.jpg', 'Cyberpunk', NULL);
INSERT INTO public.book VALUES (35, 'Ta-Nehisi Coates',           NOW(), '9780000018011', 5,  38.90, 13, 'Black Panther #1',                    NOW(), NULL, 'Marvel Comics', NULL, NULL,  32, NULL, 2025, NULL, 'T''Challa enfrenta uma revolução em Wakanda. Exploração profunda de liderança, poder e identidade.', true, 'new', '/images/covers/18-black-panther-1.jpg', 'Super-herói', NULL);
INSERT INTO public.book VALUES (36, 'Naoko Takeuchi',             NOW(), '9780000019011', 5,  36.90, 18, 'Sailor Moon Vol. 1',                  NOW(), NULL, 'Mangá Shojo',  NULL, NULL, 240, NULL, 2023, NULL, 'O clássico shojo que encantou gerações. Usagi Tsukino descobre ser a guerreira Sailor Moon.', true, NULL, '/images/covers/19-sailor-moon-1.jpg', 'Magical Girl', NULL);
INSERT INTO public.book VALUES (37, 'Brian K. Vaughan',           NOW(), '9780000020001', 5,  62.90,  7, 'Y: The Last Man Vol. 1',              NOW(), NULL, 'Independente', NULL, NULL, 128, NULL, 2023, NULL, 'Um vírus elimina todos os mamíferos machos do planeta. Exceto Yorick Brown. Uma obra-prima.', true, NULL, '/images/covers/20-y-the-last-man.jpg', 'Pós-apocalíptico', NULL);
INSERT INTO public.book VALUES (38, 'Mary Shelley / adaptação',   NOW(), '9780000021001', 5,  44.90, 10, 'Frankenstein',                        NOW(), NULL, 'Clássicos',    NULL, NULL, 192, NULL, 2024, NULL, 'A adaptação em graphic novel do clássico de Mary Shelley. O doutor Frankenstein e sua criatura.', true, NULL, '/images/covers/21-frankenstein.jpg', 'Horror Gótico', NULL);
INSERT INTO public.book VALUES (39, 'Grant Morrison',             NOW(), '9780000022001', 5,  56.90,  6, 'Superman: All-Star',                  NOW(), NULL, 'DC Comics',    NULL, NULL, 224, NULL, 2023, NULL, 'Superman descobre que tem apenas 24 horas de vida e decide realizar 12 tarefas impossíveis.', true, 'sale', '/images/covers/22-superman-allstar.jpg', 'Super-herói', 68.00);
INSERT INTO public.book VALUES (40, 'Art Spiegelman',             NOW(), '9780000023001', 5,  68.90,  9, 'Maus',                                NOW(), NULL, 'Clássicos',    NULL, NULL, 296, NULL, 2023, NULL, 'O Pulitzer dos quadrinhos. A história do Holocausto narrada pelo relato de um sobrevivente.', true, 'hot', '/images/covers/23-maus.jpg', 'Memória/Drama', NULL);
INSERT INTO public.book VALUES (41, 'Hideaki Sena',               NOW(), '9780000024001', 5,  47.90, 11, 'Parasite Eve (Mangá)',                 NOW(), NULL, 'Horror',       NULL, NULL, 264, NULL, 2025, NULL, 'A adaptação mangá do horror biológico cult. Células mitocôndrias ganham consciência própria.', true, 'new', '/images/covers/24-parasite-eve.jpg', 'Sci-Fi Horror', NULL);
INSERT INTO public.book VALUES (42, 'Naoko Takeuchi',             NOW(), '9780000019012', 5,  36.90, 15, 'Sailor Moon Vol. 2',                  NOW(), NULL, 'Mangá Shojo',  NULL, NULL, 240, NULL, 2023, NULL, 'A saga continua com novas ameaças. Sailor Moon e suas companheiras enfrentam inimigos cada vez mais poderosos.', true, NULL, '/images/covers/19-sailor-moon-1.jpg', 'Magical Girl', NULL);

SELECT setval('public.book_id_seq', 42, true);

-- ── 6. DADOS INICIAIS — CUPONS ────────────────────────────────

INSERT INTO public.coupon VALUES (1,  'PROMO10',  'PROMOTIONAL', NOW(), 10.00,  'PERCENTAGE', 1, 50.00,  NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (2,  'PROMO20',  'PROMOTIONAL', NOW(), 20.00,  'PERCENTAGE', 1, 100.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (3,  'SUPER30',  'PROMOTIONAL', NOW(), 30.00,  'PERCENTAGE', 1, 150.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (4,  'FIXO15',   'PROMOTIONAL', NOW(), 15.00,  'FIXED',      3,  60.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (5,  'FIXO30',   'PROMOTIONAL', NOW(), 30.00,  'FIXED',      2, 120.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (6,  'TROCA20',  'EXCHANGE',    NOW(), 20.00,  'FIXED',      5,   0.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (7,  'TROCA50',  'EXCHANGE',    NOW(), 50.00,  'FIXED',      5,   0.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (8,  'WELCOME',  'PROMOTIONAL', NOW(), 15.00,  'PERCENTAGE', 1,   0.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (9,  'TROCA100', 'EXCHANGE',    NOW(), 100.00, 'FIXED',      5,   0.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');
INSERT INTO public.coupon VALUES (10, 'SHELFY20', 'PROMOTIONAL', NOW(), 20.00,  'PERCENTAGE', 1,  50.00, NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 years');

SELECT setval('public.coupon_id_seq', 10, true);

-- ============================================================
-- FIM DO SCRIPT
-- O DataInitializer do Spring Boot detecta os registros
-- existentes (por ISBN/código) e não duplica na inicialização.
-- ============================================================
