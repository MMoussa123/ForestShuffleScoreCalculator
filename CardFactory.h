#pragma once

#include <memory>
#include <unordered_map>
#include <string>
#include <vector>
#include "Card.h"
#include "Scoring.h"

struct CardDefinition
{
    std::string name;
    CardCategory category;
    std::unique_ptr<Scoring> rule;
};

class CardFactory
{
private:
    std::unordered_map<Species, CardDefinition> cardDatabase;
    
    void initializeDatabase(const std::vector<const Forest*>& forests);
    
    const CardDefinition& getDefinition(Species species) const;

public:
    // Pass all player forests (including the current player's forest is safe).
    // Forests must remain alive at stable addresses while scoring.
    explicit CardFactory(const std::vector<const Forest*>& forests);
    
    CardFactory(const CardFactory&) = delete;
    
    CardFactory& operator=(const CardFactory&) = delete;

    // Caller owns the card; factory must outlive cards using its rules.
    std::unique_ptr<Card> createCard(Species species) const;
    std::string getCardName(Species species) const;
    CardCategory getCardCategory(Species species) const;
    Scoring* getScoringRule(Species species) const;
    std::vector<Species> getAllSpecies() const;
};
