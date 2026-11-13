package com.damiska.homescroll;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

@SpringBootApplication
@RestController
//@CrossOrigin(origins = "http://localhost:8081")
public class HomescrollApplication {

	RestClient defaultClient = RestClient.create();
	public static void main(String[] args) {
		SpringApplication.run(HomescrollApplication.class, args);
	}
	@GetMapping("/hello")
	public String hello(@RequestParam(defaultValue = "World") String name) {
		return String.format("Hello %s!", name);
	}

	@GetMapping("/pull-rss")
	public String pullrss(@RequestParam(defaultValue = "https://danielmiessler.com/feed.rss") String url) {
		ResponseEntity<String> result = defaultClient.get()
				.uri(url)
				.retrieve()
				.toEntity(String.class);

		return result.getBody();
	}
}
