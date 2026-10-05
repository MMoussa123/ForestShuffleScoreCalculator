#include "Card.h"

class Tree : public Card
{
    private:
    Card* topCard;
    Card* leftCard;
    Card* rightCard;
    Card* bottomCard;

    public:
    Tree(CardCategory category, Species species, string name, Card* topCard, Card* leftCard, Card* rightCard, Card* bottomCard);
    Tree(CardCategory category, Species species, string name);

    Card* get_top();
    Card* get_left();
    Card* get_right();
    Card* get_bottom();
};