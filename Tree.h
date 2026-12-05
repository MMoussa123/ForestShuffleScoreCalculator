#pragma once
#include "Card.h"

class Tree : public Card
{
    private:
        vector<Card*> topCard;
        vector<Card*> leftCard;
        vector<Card*> rightCard;
        vector<Card*> bottomCard;

    public:
        Tree(CardCategory category, Species species);

        // setters
        void set_top(Card* card);
        void set_left(Card* card);
        void set_right(Card* card);
        void set_bottom(Card* card);

        // getters
        vector<Card*> get_top() const;
        vector<Card*> get_left() const;
        vector<Card*> get_right() const;
        vector<Card*> get_bottom() const;

        int get_attached_count() const;
        vector<Card*> get_attached_cards() const;
        bool is_fully_occupied() const;
};