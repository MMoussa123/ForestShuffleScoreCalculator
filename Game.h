#pragma once

#include "Forest.h"
#include <memory>
#include <string>
#include <vector>

struct Player
{
    string name;
    Forest forest;
};

class Game
{
    private:
        vector<unique_ptr<Player>> players;

    public:
        // Create and register a new player.
        void addPlayer(string name)
        {
            players.push_back(make_unique<Player>());
            players.back()->name = name;
        }

        // Access a specific player.
        Player& getPlayer(int index)	
        {
            return *players.at(index);
        }

        // Return the number of players.
        int getPlayerCount() const
        {
            return players.size();
        }

        // Access a specific player's forest.
        Forest& getForest(int index)
        {
            return players.at(index)->forest;
        }

        // Return pointers to all forests.
        vector<const Forest*> getForests() const
        {
            vector<const Forest*> forests;

            for (const auto& player : players)
            {
                forests.push_back(&player->forest);
            }

            return forests;
        }

        // Return all forests except the specified player's forest.
        vector<const Forest*> getOtherForests(int index) const
        {
            vector<const Forest*> forests;

            for (int i = 0; i < players.size(); ++i)
            {
                if (i != index)
                {
                    forests.push_back(&players[i]->forest);
                }
            }

            return forests;
        }

        // Reset the game.
        void resetGame()
        {
            players.clear();
        }
};