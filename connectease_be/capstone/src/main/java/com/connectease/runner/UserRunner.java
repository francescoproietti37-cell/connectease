package com.connectease.runner;

import com.connectease.entity.Comment;
import com.connectease.entity.Post;
import com.connectease.entity.User;
import com.connectease.entity.Trend;
import com.connectease.repository.CommentRepository;
import com.connectease.repository.PostRepository;
import com.connectease.repository.TrendRepository;
import com.connectease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class UserRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final TrendRepository trendRepository;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Generazione Utenti (se il DB è quasi vuoto)
        if (userRepository.count() <= 1) {
            System.out.println("Database vuoto o quasi. Generazione 30 utenti mockup...");
            generateMockData();
        }
    }

    private void generateMockData() {
        String[] firstNames = {"Mario", "Giulia", "Luca", "Anna", "Francesco", "Elena", "Alessandro", "Sofia", "Andrea", "Martina", "Marco", "Chiara", "Giuseppe", "Roberta", "Davide", "Paola", "Stefano", "Simona", "Roberto", "Silvia", "Lorenzo", "Valentina", "Giovanni", "Federica", "Antonio", "Monica", "Pietro", "Laura", "Giorgio", "Sara"};
        String[] lastNames = {"Rossi", "Bianchi", "Verdi", "Russo", "Ferrari", "Romano", "Colombo", "Ricci", "Marino", "Greco", "Bruno", "Gallo", "Conti", "De Luca", "Mancini", "Costa", "Giordano", "Rizzo", "Lombardi", "Moretti", "Barbieri", "Fontana", "Santoro", "Mariani", "Rinaldi", "Ferrara", "Galli", "Martini", "Leone", "Longo"};
        String[] departments = {"IT", "Risorse Umane", "Sviluppo Software", "Marketing", "Vendite", "Finance", "Legal", "Operations", "R&D", "Support"};

        List<User> users = new ArrayList<>();
        
        // 1. Creazione Utenti
        for (int i = 0; i < 30; i++) {
            String firstName = firstNames[i];
            String lastName = lastNames[i];
            String username = (firstName + "_" + lastName).toLowerCase();
            
            users.add(User.builder()
                    .username(username)
                    .email(username + "@connectease.it")
                    .password(passwordEncoder.encode("password123"))
                    .firstName(firstName)
                    .lastName(lastName)
                    .department(departments[i % departments.length])
                    .avatarUrl("https://api.dicebear.com/7.x/avataaars/svg?seed=" + firstName + i)
                    .role(User.Role.USER)
                    .following(new HashSet<>())
                    .build());
        }
        userRepository.saveAll(users);

        // 2. Creazione Relazioni Following (casuali)
        for (User user : users) {
            int followingCount = random.nextInt(8) + 4; // Ogni utente segue 4-12 persone
            for (int f = 0; f < followingCount; f++) {
                User target = users.get(random.nextInt(users.size()));
                if (!user.equals(target)) {
                    user.getFollowing().add(target);
                }
            }
        }
        userRepository.saveAll(users);

        // 3. Creazione Post (50 post)
        String[] italianPhrases = {
            "Oggi ho completato un progetto molto importante! 🚀 #lavoro #successo #ConnectEase",
            "Qualcuno ha consigli su come migliorare la gestione del tempo? #productivity #tips",
            "Bellissima giornata oggi in ufficio, il team è fantastico! #teamwork #office",
            "Ho appena finito di leggere un libro incredibile sulla leadership. #growth #learning",
            "Caffè e codice: il modo migliore per iniziare la giornata. ☕💻 #coding #coffee",
            "Quali sono i vostri obiettivi per questa settimana? #goals #monday",
            "Orgoglioso di far parte di ConnectEase! Una realtà in continua crescita. #career #company",
            "La collaborazione è la chiave per superare ogni sfida aziendale. #collaboration",
            "Nuove funzionalità in arrivo sul portale... restate sintonizzati! #update #feature",
            "Un saluto a tutti i colleghi del dipartimento IT! #IT #tech",
            "Il workshop di oggi sulla sicurezza informatica è stato illuminante. #security #cyber",
            "Ricordatevi che domani c'è il meeting generale alle 10:00. #announcement #meeting",
            "Stiamo cercando nuovi talenti per il team di marketing. Passate parola! #hiring #marketing",
            "Finalmente weekend! Buon riposo a tutti i lavoratori. #weekend #relax",
            "Innovazione non è solo tecnologia, ma un modo di pensare. #innovation #mindset",
            "Avete visto l'ultimo aggiornamento delle linee guida aziendali? #policy",
            "Ottimo pranzo oggi con i colleghi del reparto Finance. #lunch #networking",
            "La formazione continua è essenziale nel nostro settore. #education #skills",
            "Iniziamo la giornata con energia positiva! 💪 #motivation #morning",
            "Cosa ne pensate dell'intelligenza artificiale applicata al nostro flusso di lavoro? #AI #future",
            "Grandi novità per il prossimo trimestre, non vedo l'ora di condividerle. #planning",
            "Un piccolo successo oggi, un grande passo per il team domani. #win #team",
            "Condividere le conoscenze è il modo migliore per crescere insieme. #sharing #growth",
            "Il feedback costruttivo è un dono, usiamolo bene. #feedback #improvement",
            "Pausa caffè meritata dopo una maratona di debug! ☕ #debug #devlife"
        };

        String[] italianComments = {
            "Grande lavoro! Continua così.",
            "Sono d'accordo con te, la collaborazione è fondamentale.",
            "Ottimo post, molto utile.",
            "Interessante punto di vista!",
            "Congratulazioni per il risultato!",
            "Spero di vederti al meeting di domani.",
            "Concordo in pieno!",
            "Grazie per la condivisione.",
            "Bellissimo post!",
            "Verissimo, parola d'ordine: innovazione.",
            "Top! 🔝",
            "Grazie dell'informazione!",
            "Sempre sul pezzo!",
            "Ottima riflessione."
        };

        for (int i = 0; i < 50; i++) {
            User author = users.get(random.nextInt(users.size()));
            Post post = Post.builder()
                    .content(italianPhrases[random.nextInt(italianPhrases.length)])
                    .author(author)
                    .likes(new ArrayList<>())
                    .comments(new ArrayList<>())
                    .build();

            // Aggiungi likes (da 3 a 20)
            int likesCount = random.nextInt(17) + 3;
            for (int l = 0; l < likesCount; l++) {
                User liker = users.get(random.nextInt(users.size()));
                if (!post.getLikes().contains(liker)) {
                    post.getLikes().add(liker);
                }
            }

            Post savedPost = postRepository.save(post);

            // Aggiungi commenti (da 1 a 4)
            int commentsCount = random.nextInt(4) + 1;
            for (int c = 0; c < commentsCount; c++) {
                User commenter = users.get(random.nextInt(users.size()));
                Comment comment = Comment.builder()
                        .content(italianComments[random.nextInt(italianComments.length)])
                        .author(commenter)
                        .post(savedPost)
                        .build();
                commentRepository.save(comment);
            }
        }
        
        // 4. Estrazione Dinamica Trends (Hashtag) dai post appena creati
        System.out.println("Estrazione hashtag dai post per popolare i Trend...");
        Map<String, Integer> hashtagCounts = new HashMap<>();
        Pattern hashtagPattern = Pattern.compile("#(\\w+)");
        
        List<Post> allPosts = postRepository.findAll();
        for (Post p : allPosts) {
            Matcher matcher = hashtagPattern.matcher(p.getContent());
            while (matcher.find()) {
                String tag = "#" + matcher.group(1);
                hashtagCounts.put(tag, hashtagCounts.getOrDefault(tag, 0) + 1);
            }
        }
        
        // Ordiniamo per frequenza e prendiamo i top 5
        List<Trend> trends = hashtagCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(entry -> Trend.builder()
                        .hashtag(entry.getKey())
                        .description("Trend del momento")
                        .postCount(entry.getValue())
                        .build())
                .collect(Collectors.toList());
        
        // Aggiungiamo quelli speciali se mancano (per assicurarci che ci sia sempre qualcosa di bello da vedere)
        if (trends.size() < 3) {
            trends.add(Trend.builder().hashtag("#ConnectEaseRelaunch").description("Nuova UI online!").postCount(42).build());
            trends.add(Trend.builder().hashtag("#Hackathon2026").description("Iscrizioni aperte").postCount(15).build());
        }
        
        trendRepository.saveAll(trends);
        
        System.out.println("Data seeding completato: 30 utenti, relazioni following, 50 post e " + trends.size() + " trends estratti dai post!");
    }
}
